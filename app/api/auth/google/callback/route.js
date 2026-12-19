import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, signSessionToken } from "@/lib/session";
import { springFetch } from "@/lib/spring-api";

export async function GET(req) {
  const url = new URL(req.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/sign-in?error=google_auth_failed`);
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    const tokens = await tokenRes.json();
    if (!tokens.access_token) {
      return NextResponse.redirect(`${origin}/sign-in?error=google_token_failed`);
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = await profileRes.json();

    if (!profile.email) {
      return NextResponse.redirect(`${origin}/sign-in?error=google_email_missing`);
    }

    const sbRes = await springFetch("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({
        email: profile.email.toLowerCase(),
        name: profile.name || profile.email.split("@")[0],
        imageUrl: profile.picture || null,
      }),
    });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, signSessionToken(sbRes.user.id), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.redirect(`${origin}${sbRes.redirectTo || "/dashboard"}`);
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return NextResponse.redirect(`${origin}/sign-in?error=google_callback_error`);
  }
}
