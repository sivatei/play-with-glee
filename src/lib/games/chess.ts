export type ChessColor = "w" | "b";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export interface ChessPiece {
  color: ChessColor;
  type: PieceType;
}

export interface ChessCoord {
  r: number;
  c: number;
}

export interface ChessMove {
  from: ChessCoord;
  to: ChessCoord;
  promotion?: Exclude<PieceType, "p" | "k">;
  isEnPassant?: boolean;
  isCastle?: "k" | "q";
}

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export interface ChessState {
  board: (ChessPiece | null)[][];
  turn: ChessColor;
  castling: CastlingRights;
  enPassant: ChessCoord | null;
  halfmoveClock: number;
  capturedByWhite: ChessPiece[];
  capturedByBlack: ChessPiece[];
}

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

export function createInitialChessState(): ChessState {
  const backRow: PieceType[] = ["r", "n", "b", "q", "k", "b", "n", "r"];
  const board: (ChessPiece | null)[][] = Array.from({ length: 8 }, () =>
    Array(8).fill(null),
  );

  for (let c = 0; c < 8; c++) {
    board[0][c] = { color: "b", type: backRow[c] };
    board[1][c] = { color: "b", type: "p" };
    board[6][c] = { color: "w", type: "p" };
    board[7][c] = { color: "w", type: backRow[c] };
  }

  return {
    board,
    turn: "w",
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassant: null,
    halfmoveClock: 0,
    capturedByWhite: [],
    capturedByBlack: [],
  };
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function cloneBoard(board: (ChessPiece | null)[][]): (ChessPiece | null)[][] {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function findKing(
  board: (ChessPiece | null)[][],
  color: ChessColor,
): ChessCoord | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === "k") {
        return { r, c };
      }
    }
  }
  return null;
}

export function isSquareAttacked(
  board: (ChessPiece | null)[][],
  targetR: number,
  targetC: number,
  byColor: ChessColor,
): boolean {
  // Pawn attacks
  const pawnDir = byColor === "w" ? 1 : -1;
  for (const dc of [-1, 1]) {
    const pr = targetR + pawnDir;
    const pc = targetC + dc;
    if (inBounds(pr, pc)) {
      const p = board[pr][pc];
      if (p && p.color === byColor && p.type === "p") return true;
    }
  }

  // Knight attacks
  const knightOffsets = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = targetR + dr;
    const nc = targetC + dc;
    if (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p && p.color === byColor && p.type === "n") return true;
    }
  }

  // King attacks
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const kr = targetR + dr;
      const kc = targetC + dc;
      if (inBounds(kr, kc)) {
        const p = board[kr][kc];
        if (p && p.color === byColor && p.type === "k") return true;
      }
    }
  }

  // Rook / Queen orthogonal rays
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === "r" || p.type === "q")) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Bishop / Queen diagonal rays
  for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === "b" || p.type === "q")) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}

export function isInCheck(
  board: (ChessPiece | null)[][],
  color: ChessColor,
): boolean {
  const king = findKing(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king.r, king.c, color === "w" ? "b" : "w");
}

function generatePseudoMoves(state: ChessState, r: number, c: number): ChessMove[] {
  const piece = state.board[r][c];
  if (!piece || piece.color !== state.turn) return [];

  const moves: ChessMove[] = [];
  const enemy: ChessColor = piece.color === "w" ? "b" : "w";

  if (piece.type === "p") {
    const dir = piece.color === "w" ? -1 : 1;
    const startRow = piece.color === "w" ? 6 : 1;
    const promoRow = piece.color === "w" ? 0 : 7;

    const pushPawnMove = (toR: number, toC: number, isEnPassant = false) => {
      if (toR === promoRow) {
        moves.push(
          { from: { r, c }, to: { r: toR, c: toC }, promotion: "q" },
          { from: { r, c }, to: { r: toR, c: toC }, promotion: "r" },
          { from: { r, c }, to: { r: toR, c: toC }, promotion: "b" },
          { from: { r, c }, to: { r: toR, c: toC }, promotion: "n" },
        );
      } else {
        moves.push({ from: { r, c }, to: { r: toR, c: toC }, isEnPassant });
      }
    };

    if (inBounds(r + dir, c) && !state.board[r + dir][c]) {
      pushPawnMove(r + dir, c);
      if (r === startRow && !state.board[r + dir * 2][c]) {
        moves.push({ from: { r, c }, to: { r: r + dir * 2, c } });
      }
    }

    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const target = state.board[nr][nc];
      if (target && target.color === enemy) {
        pushPawnMove(nr, nc);
      } else if (
        state.enPassant &&
        state.enPassant.r === nr &&
        state.enPassant.c === nc
      ) {
        pushPawnMove(nr, nc, true);
      }
    }
    return moves;
  }

  if (piece.type === "n") {
    for (const [dr, dc] of [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const target = state.board[nr][nc];
      if (!target || target.color === enemy) {
        moves.push({ from: { r, c }, to: { r: nr, c: nc } });
      }
    }
    return moves;
  }

  if (piece.type === "k") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const target = state.board[nr][nc];
        if (!target || target.color === enemy) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc } });
        }
      }
    }

    // Castling
    const homeRow = piece.color === "w" ? 7 : 0;
    if (r === homeRow && c === 4 && !isSquareAttacked(state.board, r, c, enemy)) {
      const canK = piece.color === "w" ? state.castling.wK : state.castling.bK;
      const canQ = piece.color === "w" ? state.castling.wQ : state.castling.bQ;

      if (
        canK &&
        !state.board[homeRow][5] &&
        !state.board[homeRow][6] &&
        !isSquareAttacked(state.board, homeRow, 5, enemy) &&
        !isSquareAttacked(state.board, homeRow, 6, enemy)
      ) {
        moves.push({
          from: { r, c },
          to: { r: homeRow, c: 6 },
          isCastle: "k",
        });
      }

      if (
        canQ &&
        !state.board[homeRow][1] &&
        !state.board[homeRow][2] &&
        !state.board[homeRow][3] &&
        !isSquareAttacked(state.board, homeRow, 3, enemy) &&
        !isSquareAttacked(state.board, homeRow, 2, enemy)
      ) {
        moves.push({
          from: { r, c },
          to: { r: homeRow, c: 2 },
          isCastle: "q",
        });
      }
    }
    return moves;
  }

  const dirs =
    piece.type === "r"
      ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
      : piece.type === "b"
        ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
        : [
            [-1, 0], [1, 0], [0, -1], [0, 1],
            [-1, -1], [-1, 1], [1, -1], [1, 1],
          ];

  for (const [dr, dc] of dirs) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const target = state.board[nr][nc];
      if (!target) {
        moves.push({ from: { r, c }, to: { r: nr, c: nc } });
      } else {
        if (target.color === enemy) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc } });
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return moves;
}

export function applyChessMove(state: ChessState, move: ChessMove): ChessState {
  const nextBoard = cloneBoard(state.board);
  const moving = nextBoard[move.from.r][move.from.c]!;
  let captured = nextBoard[move.to.r][move.to.c];

  if (move.isEnPassant) {
    const capRow = moving.color === "w" ? move.to.r + 1 : move.to.r - 1;
    captured = nextBoard[capRow][move.to.c];
    nextBoard[capRow][move.to.c] = null;
  }

  nextBoard[move.from.r][move.from.c] = null;
  nextBoard[move.to.r][move.to.c] = {
    color: moving.color,
    type: move.promotion ?? moving.type,
  };

  if (move.isCastle === "k") {
    const row = moving.color === "w" ? 7 : 0;
    nextBoard[row][5] = nextBoard[row][7];
    nextBoard[row][7] = null;
  } else if (move.isCastle === "q") {
    const row = moving.color === "w" ? 7 : 0;
    nextBoard[row][3] = nextBoard[row][0];
    nextBoard[row][0] = null;
  }

  const nextCastling = { ...state.castling };
  if (moving.type === "k") {
    if (moving.color === "w") {
      nextCastling.wK = false;
      nextCastling.wQ = false;
    } else {
      nextCastling.bK = false;
      nextCastling.bQ = false;
    }
  }
  if (moving.type === "r") {
    if (move.from.r === 7 && move.from.c === 0) nextCastling.wQ = false;
    if (move.from.r === 7 && move.from.c === 7) nextCastling.wK = false;
    if (move.from.r === 0 && move.from.c === 0) nextCastling.bQ = false;
    if (move.from.r === 0 && move.from.c === 7) nextCastling.bK = false;
  }
  if (move.to.r === 7 && move.to.c === 0) nextCastling.wQ = false;
  if (move.to.r === 7 && move.to.c === 7) nextCastling.wK = false;
  if (move.to.r === 0 && move.to.c === 0) nextCastling.bQ = false;
  if (move.to.r === 0 && move.to.c === 7) nextCastling.bK = false;

  const nextEnPassant =
    moving.type === "p" && Math.abs(move.to.r - move.from.r) === 2
      ? { r: (move.from.r + move.to.r) / 2, c: move.from.c }
      : null;

  const capturedByWhite = [...state.capturedByWhite];
  const capturedByBlack = [...state.capturedByBlack];
  if (captured) {
    if (moving.color === "w") capturedByWhite.push(captured);
    else capturedByBlack.push(captured);
  }

  return {
    board: nextBoard,
    turn: state.turn === "w" ? "b" : "w",
    castling: nextCastling,
    enPassant: nextEnPassant,
    halfmoveClock:
      moving.type === "p" || captured ? 0 : state.halfmoveClock + 1,
    capturedByWhite,
    capturedByBlack,
  };
}

export function getLegalChessMoves(state: ChessState): ChessMove[] {
  const legal: ChessMove[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (state.board[r][c]?.color !== state.turn) continue;
      const pseudo = generatePseudoMoves(state, r, c);
      for (const move of pseudo) {
        const next = applyChessMove(state, move);
        if (!isInCheck(next.board, state.turn)) {
          legal.push(move);
        }
      }
    }
  }
  return legal;
}

export function evaluateChessPosition(
  state: ChessState,
  perspective: ChessColor,
): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (!p) continue;
      const centerBonus =
        r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 14 : 0;
      const val = PIECE_VALUES[p.type] + centerBonus;
      score += p.color === perspective ? val : -val;
    }
  }
  return score;
}

export function pickBotChessMove(state: ChessState): ChessMove | null {
  const legal = getLegalChessMoves(state);
  if (legal.length === 0) return null;

  const botColor = state.turn;
  let bestMove = legal[0];
  let bestScore = -Infinity;

  for (const move of legal) {
    // Prefer queen promotions automatically for bot
    if (move.promotion && move.promotion !== "q") continue;
    const afterBot = applyChessMove(state, move);
    const oppMoves = getLegalChessMoves(afterBot);

    let worstReplyScore: number;
    if (oppMoves.length === 0) {
      worstReplyScore = isInCheck(afterBot.board, afterBot.turn)
        ? 100000
        : 0;
    } else {
      worstReplyScore = Infinity;
      for (const reply of oppMoves) {
        if (reply.promotion && reply.promotion !== "q") continue;
        const afterOpp = applyChessMove(afterBot, reply);
        const evalScore = evaluateChessPosition(afterOpp, botColor);
        if (evalScore < worstReplyScore) {
          worstReplyScore = evalScore;
        }
      }
    }

    const jitter = Math.random() * 6;
    if (worstReplyScore + jitter > bestScore) {
      bestScore = worstReplyScore + jitter;
      bestMove = move;
    }
  }

  return bestMove;
}
