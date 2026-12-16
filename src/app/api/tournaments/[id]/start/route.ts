import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { buildAndStartBracket } from "@/lib/community/tournaments";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    const sql = getSql();

    const rows = (await sql`
      SELECT id, created_by, status
      FROM tournaments
      WHERE id = ${id}
      LIMIT 1
    `) as { id: string; created_by: string | null; status: string }[];
    const tour = rows[0];

    if (!tour) {
      return NextResponse.json(
        { error: "Tournament not found." },
        { status: 404 },
      );
    }
    if (tour.created_by !== user.id) {
      return NextResponse.json(
        { error: "Only the tournament creator can start it early." },
        { status: 403 },
      );
    }
    if (tour.status !== "open") {
      return NextResponse.json(
        { error: "Tournament has already started." },
        { status: 409 },
      );
    }

    await buildAndStartBracket(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Start tournament error:", error);
    return NextResponse.json(
      { error: "Could not start tournament." },
      { status: 500 },
    );
  }
}
