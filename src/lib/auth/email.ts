import { getSql } from "@/lib/db";
import { generateToken, hashToken } from "./tokens";

export function getAppBaseUrl(requestUrl?: string): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (requestUrl) {
    return new URL(requestUrl).origin;
  }
  return "http://localhost:3000";
}

export async function createVerificationLink(params: {
  userId: string;
  email: string;
  playerId: string;
  purpose: "email_verify" | "password_reset";
  requestUrl?: string;
}): Promise<{ devPreviewUrl?: string }> {
  const sql = getSql();
  const rawToken = generateToken();
  const tokenHash = hashToken(rawToken);
  const ttlHours = params.purpose === "email_verify" ? 24 : 1;
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  await sql`
    INSERT INTO verification_tokens (user_id, token_hash, purpose, expires_at)
    VALUES (${params.userId}, ${tokenHash}, ${params.purpose}, ${expiresAt.toISOString()})
  `;

  const baseUrl = getAppBaseUrl(params.requestUrl);
  const path =
    params.purpose === "email_verify"
      ? `/verify-email?token=${rawToken}`
      : `/reset-password?token=${rawToken}`;
  const fullUrl = `${baseUrl}${path}`;

  // In development, log the link so the developer can test without an SMTP key.
  console.info(
    `[Play With Glee Email Preview] To: ${params.email} | Player ID: ${params.playerId} | Purpose: ${params.purpose} | Link: ${fullUrl}`,
  );

  if (process.env.NODE_ENV !== "production") {
    return { devPreviewUrl: path };
  }
  return {};
}
