export type SudokuDifficulty = "easy" | "medium" | "hard";

export interface SudokuPuzzle {
  puzzle: number[][];
  solution: number[][];
  given: boolean[][];
}

const BASE_SOLUTION: number[][] = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

const CLUES_BY_DIFFICULTY: Record<SudokuDifficulty, number> = {
  easy: 38,
  medium: 31,
  hard: 25,
};

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a fresh valid 9x9 Sudoku puzzle by permuting digits, bands, and stacks
 * of a valid base solution, then masking cells according to difficulty.
 */
export function generateSudokuPuzzle(
  difficulty: SudokuDifficulty,
): SudokuPuzzle {
  const digitMap = [0, ...shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9])];

  const rowOrder = shuffled([0, 1, 2]).flatMap((band) =>
    shuffled([0, 1, 2]).map((offset) => band * 3 + offset),
  );
  const colOrder = shuffled([0, 1, 2]).flatMap((stack) =>
    shuffled([0, 1, 2]).map((offset) => stack * 3 + offset),
  );

  const solution = rowOrder.map((r) =>
    colOrder.map((c) => digitMap[BASE_SOLUTION[r][c]]),
  );

  const puzzle = solution.map((row) => [...row]);
  const given = solution.map((row) => row.map(() => true));

  const positions = shuffled(
    Array.from({ length: 81 }, (_, index) => index),
  );
  const targetClues = CLUES_BY_DIFFICULTY[difficulty];
  const cellsToClear = 81 - targetClues;

  for (let i = 0; i < cellsToClear; i++) {
    const pos = positions[i];
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    puzzle[r][c] = 0;
    given[r][c] = false;
  }

  return { puzzle, solution, given };
}

/**
 * Returns a 9x9 boolean matrix marking any cell that conflicts with another cell
 * in the same row, column, or 3x3 box.
 */
export function findSudokuConflicts(board: number[][]): boolean[][] {
  const conflicts = Array.from({ length: 9 }, () => Array(9).fill(false));

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const value = board[r][c];
      if (value === 0) continue;

      // Check row and column
      for (let i = 0; i < 9; i++) {
        if (i !== c && board[r][i] === value) {
          conflicts[r][c] = true;
          conflicts[r][i] = true;
        }
        if (i !== r && board[i][c] === value) {
          conflicts[r][c] = true;
          conflicts[i][c] = true;
        }
      }

      // Check 3x3 box
      const boxRow = Math.floor(r / 3) * 3;
      const boxCol = Math.floor(c / 3) * 3;
      for (let br = boxRow; br < boxRow + 3; br++) {
        for (let bc = boxCol; bc < boxCol + 3; bc++) {
          if ((br !== r || bc !== c) && board[br][bc] === value) {
            conflicts[r][c] = true;
            conflicts[br][bc] = true;
          }
        }
      }
    }
  }

  return conflicts;
}

export function isSudokuSolved(board: number[][]): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] < 1 || board[r][c] > 9) {
        return false;
      }
    }
  }
  const conflicts = findSudokuConflicts(board);
  return conflicts.every((row) => row.every((hasConflict) => !hasConflict));
}
