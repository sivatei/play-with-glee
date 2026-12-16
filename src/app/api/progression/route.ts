import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getUserProgression } from "@/lib/progression/engine";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const progression = await getUserProgression(user.id);
    return NextResponse.json({ progression });
  } catch (error) {
    console.error("Load progression error:", error);
    return NextResponse.json(
      { error: "Could not load progression." },
      { status: 500 },
    );
  }
}
