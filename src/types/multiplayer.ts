import type { CellValue, PlayerNumber, WinResult } from "@/lib/games/connect-four";

export type RoomType = "private" | "matchmaking";
export type RoomStatus = "lobby" | "playing" | "finished" | "closed";

export interface RoomReaction {
  id: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
}

export interface ConnectFourBoardState {
  board: CellValue[][];
  currentPlayer: PlayerNumber;
  movesCount: number;
  winResult: WinResult | null;
  isDraw: boolean;
  winnerUserId: string | null;
  forfeitReason: string | null;
  reactions: RoomReaction[];
}

export interface RoomPlayerInfo {
  userId: string;
  playerId: string;
  username: string;
  avatarId: string;
  seat: PlayerNumber;
  isReady: boolean;
  connected: boolean;
  secondsSinceSeen: number;
}

export interface RoomSnapshot {
  id: string;
  code: string;
  roomType: RoomType;
  gameSlug: string;
  hostUserId: string | null;
  status: RoomStatus;
  maxPlayers: number;
  startedAt: string | null;
  finishedAt: string | null;
  players: RoomPlayerInfo[];
  state: ConnectFourBoardState;
}

export const QUICK_REACTIONS = [
  "Hello!",
  "Nice move!",
  "Whoops!",
  "Thinking...",
  "Good game!",
  "Rematch?",
] as const;

export const CAT_REACTION_TOKENS = [
  ":cat_happy:",
  ":cat_laughing:",
  ":cat_love:",
  ":cat_cool:",
  ":cat_wow:",
  ":cat_crying:",
  ":cat_angry:",
  ":cat_sleepy:",
  ":cat_surprised:",
  ":cat_wink:",
  ":cat_thinking:",
  ":cat_party:",
] as const;
