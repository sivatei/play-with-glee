import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import type { BracketMatch, TournamentSummary } from "@/types/community";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const sql = getSql();

    const rows = (await sql`
      SELECT
        t.id,
        t.title,
        t.game_slug,
        t.status,
        t.max_players,
        t.created_by,
        t.winner_user_id,
        w.username AS winner_name,
        t.bracket_state,
        t.created_at,
        (SELECT COUNT(*)::integer FROM tournament_participants tp WHERE tp.tournament_id = t.id) AS participant_count,
        EXISTS (
          SELECT 1 FROM tournament_participants tp2
          WHERE tp2.tournament_id = t.id AND tp2.user_id = ${user?.id ?? null}
        ) AS is_joined
      FROM tournaments t
      LEFT JOIN users w ON w.id = t.winner_user_id
      ORDER BY t.created_at DESC
      LIMIT 20
    `) as {
      id: string;
      title: string;
      game_slug: string;
      status: TournamentSummary["status"];
      max_players: number;
      created_by: string | null;
      winner_user_id: string | null;
      winner_name: string | null;
      bracket_state: { matches?: BracketMatch[] };
      created_at: string | Date;
      participant_count: number;
      is_joined: boolean;
    }[];

    const tournaments: TournamentSummary[] = rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      gameSlug: String(r.game_slug),
      status: r.status,
      maxPlayers: Number(r.max_players),
      participantCount: Number(r.participant_count),
      isJoined: Boolean(r.is_joined),
      isCreator: Boolean(user && r.created_by === user.id),
      winnerUserId: r.winner_user_id ? String(r.winner_user_id) : null,
      winnerName: r.winner_name ? String(r.winner_name) : null,
      matches: r.bracket_state?.matches ?? [],
      createdAt: new Date(r.created_at).toISOString(),
    }));

    return NextResponse.json({ tournaments });
  } catch (error) {
    console.error("Load tournaments error:", error);
    return NextResponse.json(
      { error: "Could not load tournaments." },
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

    const body = (await request.json()) as { title?: string };
    const title =
      (body.title ?? "").trim().slice(0, 60) || "Connect Four Community Cup";

    const sql = getSql();
    const inserted = (await sql`
      INSERT INTO tournaments (title, game_slug, format, status, max_players, created_by)
      VALUES (${title}, 'connect-four', 'single_elimination', 'open', 4, ${user.id})
      RETURNING id
    `) as { id: string }[];

    const tournamentId = inserted[0].id;
    await sql`
      INSERT INTO tournament_participants (tournament_id, user_id, seed)
      VALUES (${tournamentId}, ${user.id}, 1)
    `;

    return NextResponse.json({ id: tournamentId }, { status: 201 });
  } catch (error) {
    console.error("Create tournament error:", error);
    return NextResponse.json(
      { error: "Could not create tournament." },
      { status: 500 },
    );
  }
}
