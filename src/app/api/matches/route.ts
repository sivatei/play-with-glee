import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { awardMatchProgression } from "@/lib/progression/engine";

const ALLOWED_GAMES = new Set([
  "sudoku",
  "connect-four",
  "color-splash",
  "checkers",
  "chess",
  "memory-match",
  "ludo",
  "trivia-battles",
  "reaction-speed",
  "daily-word-guess",
]);
const ALLOWED_OUTCOMES = new Set(["win", "loss", "draw", "completed"]);

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sql = getSql();
    const rows = await sql`
      SELECT id, game_slug, mode, outcome, duration_seconds, moves_count, metadata, created_at
      FROM match_results
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
      LIMIT 10
    `;

    return NextResponse.json({ matches: rows });
  } catch (error) {
    console.error("Load matches error:", error);
    return NextResponse.json(
      { error: "Could not load match history." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as {
      gameSlug?: string;
      mode?: string;
      outcome?: string;
      durationSeconds?: number;
      movesCount?: number;
      metadata?: Record<string, unknown>;
    };

    const gameSlug = (body.gameSlug ?? "").trim();
    const mode = (body.mode ?? "solo").trim().slice(0, 32);
    const outcome = (body.outcome ?? "").trim();
    const durationSeconds = Math.max(
      0,
      Math.min(86400, Math.round(Number(body.durationSeconds ?? 0))),
    );
    const movesCount = Math.max(
      0,
      Math.min(10000, Math.round(Number(body.movesCount ?? 0))),
    );
    const metadataJson = JSON.stringify(body.metadata ?? {});

    if (!ALLOWED_GAMES.has(gameSlug)) {
      return NextResponse.json(
        { error: "Unsupported game slug." },
        { status: 400 },
      );
    }
    if (!ALLOWED_OUTCOMES.has(outcome)) {
      return NextResponse.json(
        { error: "Invalid match outcome." },
        { status: 400 },
      );
    }

    const sql = getSql();
    const inserted = await sql`
      INSERT INTO match_results (
        user_id, game_slug, mode, outcome, duration_seconds, moves_count, metadata
      )
      VALUES (
        ${user.id},
        ${gameSlug},
        ${mode},
        ${outcome},
        ${durationSeconds},
        ${movesCount},
        ${metadataJson}::jsonb
      )
      RETURNING id, game_slug, mode, outcome, duration_seconds, moves_count, created_at
    `;

    const winIncrement =
      outcome === "win" || outcome === "completed" ? 1 : 0;
    const lossIncrement = outcome === "loss" ? 1 : 0;

    await sql`
      UPDATE users
      SET
        games_played = games_played + 1,
        wins = wins + ${winIncrement},
        losses = losses + ${lossIncrement},
        updated_at = NOW()
      WHERE id = ${user.id}
    `;

    await awardMatchProgression({
      userId: user.id,
      gameSlug,
      mode,
      outcome: outcome as "win" | "loss" | "draw" | "completed",
      movesCount,
    });

    return NextResponse.json(
      { ok: true, match: inserted[0] ?? null },
      { status: 201 },
    );
  } catch (error) {
    console.error("Save match result error:", error);
    return NextResponse.json(
      { error: "Could not save match statistics." },
      { status: 500 },
    );
  }
}
