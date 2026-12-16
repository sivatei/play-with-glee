import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { syncTournamentBracket } from "@/lib/community/tournaments";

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
    await syncTournamentBracket(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Sync tournament error:", error);
    return NextResponse.json(
      { error: "Could not sync bracket." },
      { status: 500 },
    );
  }
}
