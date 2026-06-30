import { NextResponse } from "next/server";
import { getAuthorizeUrl } from "@/lib/spotify";
import { OAUTH_STATE_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";

// Kicks off the Spotify Authorization Code flow: set a CSRF state cookie, then
// redirect the browser to Spotify's consent screen.
export async function GET() {
  const state = crypto.randomUUID();
  const res = NextResponse.redirect(getAuthorizeUrl(state));
  res.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 min to complete the round trip
  });
  return res;
}
