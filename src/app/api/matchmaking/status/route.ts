import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sql = getSql();
    const rows = (await sql`
      UPDATE matchmaking_queue
      SET last_seen_at = NOW()
      WHERE user_id = ${user.id}
      RETURNING matched_room_code
    `) as { matched_room_code: string | null }[];

    if (rows.length === 0) {
      return NextResponse.json({ status: "idle" });
    }

    const roomCode = rows[0].matched_room_code;
    if (roomCode) {
      await sql`DELETE FROM matchmaking_queue WHERE user_id = ${user.id}`;
      return NextResponse.json({ status: "matched", roomCode });
    }

    return NextResponse.json({ status: "searching" });
  } catch (error) {
    console.error("Matchmaking status error:", error);
    return NextResponse.json(
      { error: "Could not check matchmaking status." },
      { status: 500 },
    );
  }
}
