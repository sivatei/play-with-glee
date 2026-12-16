import { randomInt } from "node:crypto";
import { getSql } from "@/lib/db";
import { createEmptyBoard } from "@/lib/games/connect-four";
import {
  awardMatchProgression,
  updateGameElo,
} from "@/lib/progression/engine";
import type {
  ConnectFourBoardState,
  RoomPlayerInfo,
  RoomSnapshot,
  RoomStatus,
  RoomType,
} from "@/types/multiplayer";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const DISCONNECT_MARK_SECONDS = 20;
const DISCONNECT_FORFEIT_SECONDS = 45;

export function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  }
  return code;
}

export function createInitialBoardState(
  existingReactions: ConnectFourBoardState["reactions"] = [],
): ConnectFourBoardState {
  return {
    board: createEmptyBoard(),
    currentPlayer: 1,
    movesCount: 0,
    winResult: null,
    isDraw: false,
    winnerUserId: null,
    forfeitReason: null,
    reactions: existingReactions.slice(-12),
  };
}

export async function recordMatchOutcomeForPlayers(params: {
  gameSlug: string;
  mode: "private-room" | "matchmaking";
  players: { userId: string }[];
  winnerUserId: string | null;
  isDraw: boolean;
  durationSeconds: number;
  movesCount: number;
}) {
  const sql = getSql();
  for (const player of params.players) {
    const outcome = params.isDraw
      ? "draw"
      : params.winnerUserId === player.userId
        ? "win"
        : "loss";

    await sql`
      INSERT INTO match_results (
        user_id, game_slug, mode, outcome, duration_seconds, moves_count, metadata
      )
      VALUES (
        ${player.userId},
        ${params.gameSlug},
        ${params.mode},
        ${outcome},
        ${params.durationSeconds},
        ${params.movesCount},
        ${JSON.stringify({ winnerUserId: params.winnerUserId })}::jsonb
      )
    `;

    const winInc = outcome === "win" ? 1 : 0;
    const lossInc = outcome === "loss" ? 1 : 0;
    await sql`
      UPDATE users
      SET
        games_played = games_played + 1,
        wins = wins + ${winInc},
        losses = losses + ${lossInc},
        updated_at = NOW()
      WHERE id = ${player.userId}
    `;

    await awardMatchProgression({
      userId: player.userId,
      gameSlug: params.gameSlug,
      mode: params.mode,
      outcome,
      movesCount: params.movesCount,
    });
  }

  if (params.players.length === 2) {
    await updateGameElo({
      gameSlug: params.gameSlug,
      playerAId: params.players[0].userId,
      playerBId: params.players[1].userId,
      winnerUserId: params.winnerUserId,
      isDraw: params.isDraw,
    });
  }
}

interface RawRoomRow {
  id: string;
  code: string;
  room_type: RoomType;
  game_slug: string;
  host_user_id: string | null;
  status: RoomStatus;
  max_players: number;
  board_state: ConnectFourBoardState;
  started_at: string | Date | null;
  finished_at: string | Date | null;
}

interface RawPlayerRow {
  user_id: string;
  player_id: string;
  username: string;
  avatar_id: string;
  seat: 1 | 2;
  is_ready: boolean;
  connected: boolean;
  seconds_since_seen: number;
}

export async function getRoomSnapshot(
  rawCode: string,
  viewerUserId?: string,
): Promise<RoomSnapshot | null> {
  const code = rawCode.trim().toUpperCase();
  const sql = getSql();

  const roomRows = await sql`
    SELECT id, code, room_type, game_slug, host_user_id, status, max_players, board_state, started_at, finished_at
    FROM rooms
    WHERE code = ${code}
    LIMIT 1
  `;

  const room = roomRows[0] as RawRoomRow | undefined;
  if (!room) return null;

  if (viewerUserId) {
    await sql`
      UPDATE room_players
      SET last_seen_at = NOW(), connected = TRUE
      WHERE room_id = ${room.id} AND user_id = ${viewerUserId}
    `;
  }

  // Mark stale players as disconnected
  await sql`
    UPDATE room_players
    SET connected = FALSE
    WHERE room_id = ${room.id}
      AND connected = TRUE
      AND last_seen_at < NOW() - (${DISCONNECT_MARK_SECONDS} || ' seconds')::interval
  `;

  const playerRows = (await sql`
    SELECT
      rp.user_id,
      u.player_id,
      u.username,
      u.avatar_id,
      rp.seat,
      rp.is_ready,
      rp.connected,
      EXTRACT(EPOCH FROM (NOW() - rp.last_seen_at))::integer AS seconds_since_seen
    FROM room_players rp
    JOIN users u ON u.id = rp.user_id
    WHERE rp.room_id = ${room.id}
    ORDER BY rp.seat ASC
  `) as RawPlayerRow[];

  let status = room.status;
  let state = room.board_state;
  let finishedAt = room.finished_at
    ? new Date(room.finished_at).toISOString()
    : null;

  // Enforce disconnect grace period during active gameplay
  if (status === "playing" && playerRows.length === 2) {
    const expiredPlayer = playerRows.find(
      (p) => p.seconds_since_seen >= DISCONNECT_FORFEIT_SECONDS,
    );
    const activePlayer = playerRows.find(
      (p) => p.seconds_since_seen < DISCONNECT_FORFEIT_SECONDS,
    );

    if (expiredPlayer && activePlayer) {
      status = "finished";
      state = {
        ...state,
        winnerUserId: activePlayer.user_id,
        forfeitReason: `${expiredPlayer.username} disconnected for over ${DISCONNECT_FORFEIT_SECONDS} seconds.`,
      };
      const nowIso = new Date().toISOString();
      finishedAt = nowIso;

      const durationSeconds = room.started_at
        ? Math.max(
            0,
            Math.round(
              (Date.now() - new Date(room.started_at).getTime()) / 1000,
            ),
          )
        : 0;

      const updated = await sql`
        UPDATE rooms
        SET
          status = 'finished',
          board_state = ${JSON.stringify(state)}::jsonb,
          finished_at = NOW(),
          updated_at = NOW()
        WHERE id = ${room.id} AND status = 'playing'
        RETURNING id
      `;

      if (updated.length > 0) {
        await recordMatchOutcomeForPlayers({
          gameSlug: room.game_slug,
          mode: room.room_type === "matchmaking" ? "matchmaking" : "private-room",
          players: playerRows.map((p) => ({ userId: p.user_id })),
          winnerUserId: activePlayer.user_id,
          isDraw: false,
          durationSeconds,
          movesCount: state.movesCount ?? 0,
        });
      }
    }
  }

  const players: RoomPlayerInfo[] = playerRows.map((p) => ({
    userId: String(p.user_id),
    playerId: String(p.player_id),
    username: String(p.username),
    avatarId: String(p.avatar_id || "spark"),
    seat: p.seat,
    isReady: Boolean(p.is_ready),
    connected: Boolean(p.connected),
    secondsSinceSeen: Math.max(0, Number(p.seconds_since_seen || 0)),
  }));

  return {
    id: String(room.id),
    code: String(room.code),
    roomType: room.room_type,
    gameSlug: String(room.game_slug),
    hostUserId: room.host_user_id ? String(room.host_user_id) : null,
    status,
    maxPlayers: Number(room.max_players),
    startedAt: room.started_at ? new Date(room.started_at).toISOString() : null,
    finishedAt,
    players,
    state,
  };
}
