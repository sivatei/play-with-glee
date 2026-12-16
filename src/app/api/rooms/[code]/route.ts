import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getRoomSnapshot } from "@/lib/multiplayer/rooms";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { code } = await context.params;
    const room = await getRoomSnapshot(code, user.id);

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch (error) {
    console.error("Get room error:", error);
    return NextResponse.json(
      { error: "Could not load room state." },
      { status: 500 },
    );
  }
}
