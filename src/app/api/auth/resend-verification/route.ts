import { NextResponse } from "next/server";
import { createVerificationLink } from "@/lib/auth/email";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (user.emailVerified) {
      return NextResponse.json({
        ok: true,
        alreadyVerified: true,
        message: "Your email is already verified.",
      });
    }

    const { devPreviewUrl } = await createVerificationLink({
      userId: user.id,
      email: user.email,
      playerId: user.playerId,
      purpose: "email_verify",
      requestUrl: request.url,
    });

    return NextResponse.json({
      ok: true,
      message: "Verification link sent!",
      devVerificationUrl: devPreviewUrl ?? null,
    });
  } catch (error) {
    console.error("Resend verification error:", error);
    return NextResponse.json(
      { error: "Could not send verification link." },
      { status: 500 },
    );
  }
}
