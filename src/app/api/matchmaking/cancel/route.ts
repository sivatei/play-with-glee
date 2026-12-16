import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const sql = getSql();
    await sql`DELETE FROM matchmaking_queue WHERE user_id = ${user.id}`;
    return NextResponse.json({ status: "cancelled" });
  } catch (error) {
    console.error("Matchmaking cancel error:", error);
    return NextResponse.json(
      { error: "Could not cancel matchmaking." },
      { status: 500 },
    );
  }
}
