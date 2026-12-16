import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getOAuthProviderConfig,
  getPublicOrigin,
  OAUTH_STATE_COOKIE,
  type OAuthProvider,
} from "@/lib/auth/oauth";
import { generateToken } from "@/lib/auth/tokens";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider } = await params;
  const origin = getPublicOrigin(request);

  if (provider !== "google" && provider !== "facebook") {
    return NextResponse.redirect(`${origin}/login?error=unsupported_provider`);
  }

  const typedProvider = provider as OAuthProvider;
  const config = getOAuthProviderConfig(typedProvider, origin);

  if (!config.clientId || !config.clientSecret) {
    return NextResponse.redirect(
      `${origin}/login?error=oauth_not_configured&provider=${typedProvider}`,
    );
  }

  const state = generateToken();
  const cookieStore = await cookies();
  cookieStore.set(OAUTH_STATE_COOKIE, `${typedProvider}:${state}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  const authUrl = new URL(config.authUrl);
  authUrl.searchParams.set("client_id", config.clientId);
  authUrl.searchParams.set("redirect_uri", config.redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", config.scope);
  authUrl.searchParams.set("state", state);

  if (typedProvider === "google") {
    authUrl.searchParams.set("prompt", "select_account");
  }

  return NextResponse.redirect(authUrl.toString());
}
