import { getSql } from "@/lib/db";
import {
  createInitialBoardState,
  generateRoomCode,
} from "@/lib/multiplayer/rooms";
import type { BracketMatch } from "@/types/community";

export async function unlockSeason1Cosmetics(userId: string) {
  const sql = getSql();
  await sql`
    INSERT INTO user_cosmetics (user_id, cosmetic_key)
    VALUES
      (${userId}, 'season1_crest'),
      (${userId}, 'Season 1 Challenger')
    ON CONFLICT DO NOTHING
  `;
}

export async function createTournamentMatchRoom(params: {
  player1Id: string;
  player2Id: string;
  gameSlug: string;
}): Promise<string> {
  const sql = getSql();
  const initialState = JSON.stringify(createInitialBoardState());

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRoomCode();
    try {
      const roomRows = await sql`
        INSERT INTO rooms (
          code, room_type, game_slug, host_user_id, status, max_players, board_state, started_at
        )
        VALUES (
          ${code}, 'matchmaking', ${params.gameSlug}, ${params.player1Id}, 'playing', 2, ${initialState}::jsonb, NOW()
        )
        RETURNING id, code
      `;
      const room = roomRows[0] as { id: string; code: string };
      await sql`
        INSERT INTO room_players (room_id, user_id, seat, is_ready, connected)
        VALUES
          (${room.id}, ${params.player1Id}, 1, TRUE, TRUE),
          (${room.id}, ${params.player2Id}, 2, TRUE, TRUE)
      `;
      return room.code;
    } catch (err) {
      const pgErr = err as { code?: string };
      if (pgErr.code === "23505") continue;
      throw err;
    }
  }

  throw new Error("Could not allocate tournament room code.");
}

export async function buildAndStartBracket(tournamentId: string) {
  const sql = getSql();

  const tourRows = (await sql`
    SELECT id, game_slug, status
    FROM tournaments
    WHERE id = ${tournamentId}
    LIMIT 1
  `) as { id: string; game_slug: string; status: string }[];
  const tour = tourRows[0];
  if (!tour || tour.status !== "open") return;

  const participants = (await sql`
    SELECT tp.user_id, u.username, tp.seed
    FROM tournament_participants tp
    JOIN users u ON u.id = tp.user_id
    WHERE tp.tournament_id = ${tournamentId}
    ORDER BY tp.seed ASC
  `) as { user_id: string; username: string; seed: number }[];

  if (participants.length < 2) return;

  for (const p of participants) {
    await unlockSeason1Cosmetics(String(p.user_id));
  }

  const matches: BracketMatch[] = [];

  if (participants.length === 2) {
    const p1 = participants[0];
    const p2 = participants[1];
    const roomCode = await createTournamentMatchRoom({
      player1Id: String(p1.user_id),
      player2Id: String(p2.user_id),
      gameSlug: tour.game_slug,
    });
    matches.push({
      round: 1,
      matchIndex: 0,
      player1Id: String(p1.user_id),
      player1Name: String(p1.username),
      player2Id: String(p2.user_id),
      player2Name: String(p2.username),
      winnerId: null,
      winnerName: null,
      roomCode,
    });
  } else {
    // 3 or 4 players: 2 semifinals + 1 final
    const p1 = participants[0];
    const p2 = participants[1];
    const p3 = participants[2];
    const p4 = participants[3] ?? null;

    const sf1Code = await createTournamentMatchRoom({
      player1Id: String(p1.user_id),
      player2Id: String(p2.user_id),
      gameSlug: tour.game_slug,
    });

    matches.push({
      round: 1,
      matchIndex: 0,
      player1Id: String(p1.user_id),
      player1Name: String(p1.username),
      player2Id: String(p2.user_id),
      player2Name: String(p2.username),
      winnerId: null,
      winnerName: null,
      roomCode: sf1Code,
    });

    if (p4) {
      const sf2Code = await createTournamentMatchRoom({
        player1Id: String(p3.user_id),
        player2Id: String(p4.user_id),
        gameSlug: tour.game_slug,
      });
      matches.push({
        round: 1,
        matchIndex: 1,
        player1Id: String(p3.user_id),
        player1Name: String(p3.username),
        player2Id: String(p4.user_id),
        player2Name: String(p4.username),
        winnerId: null,
        winnerName: null,
        roomCode: sf2Code,
      });
    } else {
      // Seed 3 gets a Round 1 bye straight to Finals
      matches.push({
        round: 1,
        matchIndex: 1,
        player1Id: String(p3.user_id),
        player1Name: String(p3.username),
        player2Id: null,
        player2Name: "BYE",
        winnerId: String(p3.user_id),
        winnerName: String(p3.username),
        roomCode: null,
      });
    }

    matches.push({
      round: 2,
      matchIndex: 0,
      player1Id: null,
      player1Name: null,
      player2Id: p4 ? null : String(p3.user_id),
      player2Name: p4 ? null : String(p3.username),
      winnerId: null,
      winnerName: null,
      roomCode: null,
    });
  }

  await sql`
    UPDATE tournaments
    SET
      status = 'in_progress',
      bracket_state = ${JSON.stringify({ matches })}::jsonb,
      updated_at = NOW()
    WHERE id = ${tournamentId}
  `;
}

export async function syncTournamentBracket(tournamentId: string) {
  const sql = getSql();
  const tourRows = (await sql`
    SELECT id, game_slug, status, bracket_state, winner_user_id
    FROM tournaments
    WHERE id = ${tournamentId}
    LIMIT 1
  `) as {
    id: string;
    game_slug: string;
    status: string;
    bracket_state: { matches?: BracketMatch[] };
    winner_user_id: string | null;
  }[];

  const tour = tourRows[0];
  if (!tour || tour.status !== "in_progress") return;

  const matches: BracketMatch[] = tour.bracket_state?.matches ?? [];

  for (const match of matches) {
    if (match.winnerId || !match.roomCode) continue;

    const roomRows = (await sql`
      SELECT status, board_state
      FROM rooms
      WHERE code = ${match.roomCode}
      LIMIT 1
    `) as {
      status: string;
      board_state: { winnerUserId?: string | null; isDraw?: boolean };
    }[];

    const room = roomRows[0];
    if (room && room.status === "finished") {
      const winnerId = room.board_state?.winnerUserId ?? match.player1Id;
      match.winnerId = winnerId;
      match.winnerName =
        winnerId === match.player1Id ? match.player1Name : match.player2Name;
    }
  }

  // Advance Round 1 winners into Round 2 Finals if applicable
  const finals = matches.find((m) => m.round === 2);
  if (finals) {
    const sf1 = matches.find((m) => m.round === 1 && m.matchIndex === 0);
    const sf2 = matches.find((m) => m.round === 1 && m.matchIndex === 1);

    if (sf1?.winnerId) {
      finals.player1Id = sf1.winnerId;
      finals.player1Name = sf1.winnerName;
    }
    if (sf2?.winnerId) {
      finals.player2Id = sf2.winnerId;
      finals.player2Name = sf2.winnerName;
    }

    if (
      finals.player1Id &&
      finals.player2Id &&
      !finals.roomCode &&
      !finals.winnerId
    ) {
      finals.roomCode = await createTournamentMatchRoom({
        player1Id: finals.player1Id,
        player2Id: finals.player2Id,
        gameSlug: tour.game_slug,
      });
    }
  }

  const championshipMatch = finals ?? matches[0];
  const tournamentWinnerId = championshipMatch?.winnerId ?? null;

  await sql`
    UPDATE tournaments
    SET
      status = ${tournamentWinnerId ? "completed" : "in_progress"},
      winner_user_id = ${tournamentWinnerId},
      bracket_state = ${JSON.stringify({ matches })}::jsonb,
      updated_at = NOW()
    WHERE id = ${tournamentId}
  `;
}
