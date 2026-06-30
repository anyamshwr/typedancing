import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode, getProfile } from "@/lib/spotify";
import {
  createSession,
  setSessionCookie,
  OAUTH_STATE_COOKIE,
} from "@/lib/session";
import { BASE_PATH } from "@/lib/config";

export const dynamic = "force-dynamic";

// Spotify redirects here with ?code & ?state. We verify state, exchange the code
// for tokens, persist them server-side, and drop a session cookie on the browser.
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const home = new URL(`${BASE_PATH}/`, url.origin);

  if (error) {
    home.searchParams.set("spotify", "denied");
    return NextResponse.redirect(home);
  }

  const expectedState = req.cookies.get(OAUTH_STATE_COOKIE)?.value;
  if (!code || !state || !expectedState || state !== expectedState) {
    home.searchParams.set("spotify", "error");
    return NextResponse.redirect(home);
  }

  try {
    const tokens = await exchangeCode(code);
    const profile = await getProfile(tokens.accessToken);
    const sessionId = await createSession(tokens, profile);

    home.searchParams.set("spotify", "connected");
    const res = NextResponse.redirect(home);
    setSessionCookie(res, sessionId);
    res.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  } catch (e) {
    console.error("Spotify callback failed:", e);
    home.searchParams.set("spotify", "error");
    return NextResponse.redirect(home);
  }
}
