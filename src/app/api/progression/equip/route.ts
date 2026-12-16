import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getUserProgression,
} from "@/lib/progression/engine";
import {
  getCosmeticByKey,
  type CosmeticCategory,
} from "@/types/progression";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as {
      category?: CosmeticCategory;
      key?: string;
    };
    const key = (body.key ?? "").trim();
    const def = getCosmeticByKey(key);

    if (!def || def.category !== body.category) {
      return NextResponse.json(
        { error: "Invalid cosmetic item." },
        { status: 400 },
      );
    }

    const progression = await getUserProgression(user.id);
    if (!progression.unlockedCosmetics.includes(key)) {
      return NextResponse.json(
        { error: "You have not unlocked this cosmetic yet." },
        { status: 403 },
      );
    }

    const sql = getSql();
    if (def.category === "frame") {
      await sql`UPDATE users SET equipped_frame = ${key}, updated_at = NOW() WHERE id = ${user.id}`;
    } else if (def.category === "title") {
      await sql`UPDATE users SET equipped_title = ${key}, updated_at = NOW() WHERE id = ${user.id}`;
    } else {
      await sql`UPDATE users SET equipped_bg = ${key}, updated_at = NOW() WHERE id = ${user.id}`;
    }

    const updated = await getUserProgression(user.id);
    return NextResponse.json({ progression: updated });
  } catch (error) {
    console.error("Equip cosmetic error:", error);
    return NextResponse.json(
      { error: "Could not equip cosmetic." },
      { status: 500 },
    );
  }
}
