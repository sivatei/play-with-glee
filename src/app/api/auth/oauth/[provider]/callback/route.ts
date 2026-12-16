import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import {
  getOAuthProviderConfig,
  getPublicOrigin,
  OAUTH_PENDING_COOKIE,
  OAUTH_STATE_COOKIE,
  sanitizeSuggestedUsername,
  signPayload,
  type OAuthProvider,
  type PendingOAuthPayload,
} from "@/lib/auth/oauth";
import { createSession } from "@/lib/auth/session";
import { normalizeEmail } from "@/lib/auth/validation";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider } = await params;
  const origin = getPublicOrigin(request);
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (provider !== "google" && provider !== "facebook") {
    return NextResponse.redirect(`${origin}/login?error=unsupported_provider`);
  }

  const typedProvider = provider as OAuthProvider;
  const cookieStore = await cookies();
  const expectedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(OAUTH_STATE_COOKIE);

  if (!code || !state || expectedState !== `${typedProvider}:${state}`) {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  const config = getOAuthProviderConfig(typedProvider, origin);
  if (!config.clientId || !config.clientSecret) {
    return NextResponse.redirect(
      `${origin}/login?error=oauth_not_configured&provider=${typedProvider}`,
    );
  }

  try {
    let accessToken = "";
    if (typedProvider === "google") {
      const tokenRes = await fetch(config.tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: config.clientId,
          client_secret: config.clientSecret,
          redirect_uri: config.redirectUri,
          grant_type: "authorization_code",
        }),
      });
      const tokenData = (await tokenRes.json()) as { access_token?: string };
      accessToken = tokenData.access_token ?? "";
    } else {
      const tokenUrl = new URL(config.tokenUrl);
      tokenUrl.searchParams.set("client_id", config.clientId);
      tokenUrl.searchParams.set("client_secret", config.clientSecret);
      tokenUrl.searchParams.set("redirect_uri", config.redirectUri);
      tokenUrl.searchParams.set("code", code);
      const tokenRes = await fetch(tokenUrl.toString());
      const tokenData = (await tokenRes.json()) as { access_token?: string };
      accessToken = tokenData.access_token ?? "";
    }

    if (!accessToken) {
      return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
    }

    let providerId = "";
    let email = "";
    let displayName = "";

    if (typedProvider === "google") {
      const profileRes = await fetch(
        "https://openidconnect.googleapis.com/v1/userinfo",
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const profile = (await profileRes.json()) as {
        sub?: string;
        email?: string;
        name?: string;
      };
      providerId = String(profile.sub ?? "");
      email = normalizeEmail(profile.email ?? "");
      displayName = String(profile.name ?? "");
    } else {
      const profileRes = await fetch(
        `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`,
      );
      const profile = (await profileRes.json()) as {
        id?: string;
        name?: string;
        email?: string;
      };
      providerId = String(profile.id ?? "");
      email = normalizeEmail(
        profile.email || `facebook_${providerId}@oauth.playwithglee.local`,
      );
      displayName = String(profile.name ?? "");
    }

    if (!providerId || !email) {
      return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
    }

    const sql = getSql();
    const sentinel = `oauth:${typedProvider}:${providerId}`;
    const existingRows = (await sql`
      SELECT id, account_status
      FROM users
      WHERE LOWER(email) = ${email}
         OR password_hash = ${sentinel}
      LIMIT 1
    `) as { id: string; account_status?: string }[];

    const existing = existingRows[0];
    if (existing) {
      if (existing.account_status === "suspended") {
        return NextResponse.redirect(`${origin}/login?error=suspended`);
      }
      await sql`
        UPDATE users SET email_verified = TRUE, updated_at = NOW() WHERE id = ${existing.id}
      `;
      await createSession(String(existing.id));
      return NextResponse.redirect(`${origin}/profile`);
    }

    const pending: PendingOAuthPayload = {
      provider: typedProvider,
      providerId,
      email,
      suggestedUsername: sanitizeSuggestedUsername(displayName),
      exp: Date.now() + 15 * 60 * 1000,
    };

    cookieStore.set(OAUTH_PENDING_COOKIE, signPayload(pending), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 900,
    });

    return NextResponse.redirect(
      `${origin}/oauth-username?suggested=${encodeURIComponent(pending.suggestedUsername)}`,
    );
  } catch (error) {
    console.error("OAuth callback error:", error);
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }
}
