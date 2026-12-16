export const ROWS = 6;
export const COLS = 7;

export type PlayerNumber = 1 | 2;
export type CellValue = 0 | PlayerNumber;

export interface WinResult {
  winner: PlayerNumber;
  line: [number, number][];
}

export function createEmptyBoard(): CellValue[][] {
  return Array.from({ length: ROWS }, () => Array<CellValue>(COLS).fill(0));
}

export function getAvailableRow(board: CellValue[][], col: number): number {
  if (col < 0 || col >= COLS) return -1;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === 0) {
      return r;
    }
  }
  return -1;
}

export function dropDisc(
  board: CellValue[][],
  col: number,
  player: PlayerNumber,
): { nextBoard: CellValue[][]; row: number } | null {
  const row = getAvailableRow(board, col);
  if (row === -1) return null;

  const nextBoard = board.map((r) => [...r]);
  nextBoard[row][col] = player;
  return { nextBoard, row };
}

export function isBoardFull(board: CellValue[][]): boolean {
  return board[0].every((cell) => cell !== 0);
}

const DIRECTIONS: [number, number][] = [
  [0, 1],  // horizontal
  [1, 0],  // vertical
  [1, 1],  // diagonal down-right
  [1, -1], // diagonal down-left
];

export function checkConnectFourWinner(board: CellValue[][]): WinResult | null {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const player = board[r][c];
      if (player === 0) continue;

      for (const [dr, dc] of DIRECTIONS) {
        const line: [number, number][] = [[r, c]];
        for (let step = 1; step < 4; step++) {
          const nr = r + dr * step;
          const nc = c + dc * step;
          if (
            nr < 0 ||
            nr >= ROWS ||
            nc < 0 ||
            nc >= COLS ||
            board[nr][nc] !== player
          ) {
            break;
          }
          line.push([nr, nc]);
        }

        if (line.length === 4) {
          return { winner: player, line };
        }
      }
    }
  }

  return null;
}

/**
 * Picks a tactical column for the computer opponent:
 * 1. Win immediately if possible.
 * 2. Block the human player's immediate win.
 * 3. Otherwise prefer center columns among available moves.
 */
export function chooseBotColumn(
  board: CellValue[][],
  botPlayer: PlayerNumber = 2,
): number {
  const humanPlayer: PlayerNumber = botPlayer === 1 ? 2 : 1;
  const validCols = Array.from({ length: COLS }, (_, col) => col).filter(
    (col) => getAvailableRow(board, col) !== -1,
  );

  if (validCols.length === 0) return -1;

  for (const col of validCols) {
    const attempt = dropDisc(board, col, botPlayer);
    if (attempt && checkConnectFourWinner(attempt.nextBoard)?.winner === botPlayer) {
      return col;
    }
  }

  for (const col of validCols) {
    const attempt = dropDisc(board, col, humanPlayer);
    if (attempt && checkConnectFourWinner(attempt.nextBoard)?.winner === humanPlayer) {
      return col;
    }
  }

  const centerPriority = [3, 2, 4, 1, 5, 0, 6];
  const prioritized = centerPriority.filter((col) => validCols.includes(col));
  return prioritized[0] ?? validCols[0];
}
