import { createHmac, timingSafeEqual } from "node:crypto";
import { getSql } from "@/lib/db";
import { generatePlayerId } from "@/lib/auth/tokens";

export type OAuthProvider = "google" | "facebook";

export const OAUTH_STATE_COOKIE = "pwg_oauth_state";
export const OAUTH_PENDING_COOKIE = "pwg_oauth_pending";

export interface PendingOAuthPayload {
  provider: OAuthProvider;
  providerId: string;
  email: string;
  suggestedUsername: string;
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.OAUTH_STATE_SECRET ||
    process.env.DATABASE_URL ||
    "pwg-dev-oauth-secret"
  );
}

export function signPayload(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySignedPayload<T>(token: string): T | null {
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    return JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as T;
  } catch {
    return null;
  }
}

export function getPublicOrigin(request: Request): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  const url = new URL(request.url);
  return url.origin;
}

export function getOAuthProviderConfig(
  provider: OAuthProvider,
  origin: string,
) {
  if (provider === "google") {
    return {
      clientId: process.env.GOOGLE_CLIENT_ID?.trim() ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "",
      redirectUri: `${origin}/api/auth/oauth/google/callback`,
      authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      scope: "openid email profile",
    };
  }

  return {
    clientId: process.env.FACEBOOK_CLIENT_ID?.trim() ?? "",
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET?.trim() ?? "",
    redirectUri: `${origin}/api/auth/oauth/facebook/callback`,
    authUrl: "https://www.facebook.com/v20.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v20.0/oauth/access_token",
    scope: "email,public_profile",
  };
}

export function sanitizeSuggestedUsername(rawName: string): string {
  const cleaned = rawName
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_]/g, "");
  if (cleaned.length >= 3) {
    return cleaned.slice(0, 20);
  }
  return `Player_${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function generateUniquePlayerId(): Promise<string> {
  const sql = getSql();
  for (let i = 0; i < 6; i++) {
    const candidate = generatePlayerId();
    const existing = await sql`
      SELECT id FROM users WHERE player_id = ${candidate} LIMIT 1
    `;
    if (existing.length === 0) return candidate;
  }
  throw new Error("Could not allocate a unique Player ID.");
}
