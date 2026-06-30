import "server-only";
import type { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "./supabase";
import {
  refreshAccessToken,
  type SpotifyTokens,
  type SpotifyProfile,
} from "./spotify";

/**
 * Session model
 * --------------
 * Spotify tokens are stored SERVER-SIDE in the `spotify_sessions` table, keyed by a
 * random session id held in a cookie.
 *
 * Expiry is "1 hour OR on browser close, whichever first":
 *   - Browser close  -> the cookie is a *session cookie* (no Max-Age/Expires), so the
 *     browser drops it when it fully closes. (Note: session cookies survive a single
 *     tab close while the browser stays open; full-close is the guaranteed boundary.)
 *   - 1 hour         -> enforced server-side via the `expires_at` column; an expired
 *     row is treated as no session and deleted on read.
 */

export const SESSION_COOKIE = "td_session";
export const OAUTH_STATE_COOKIE = "td_oauth_state";
const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  // NO maxAge / expires => session cookie (cleared on browser close).
};

export interface ActiveSession {
  id: string;
  tokens: SpotifyTokens;
  profile: SpotifyProfile;
  expiresAt: Date;
}

export async function createSession(
  tokens: SpotifyTokens,
  profile: SpotifyProfile,
): Promise<string> {
  const supabase = getServiceClient();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const { data, error } = await supabase
    .from("spotify_sessions")
    .insert({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
      spotify_expires_at: new Date(tokens.expiresAt).toISOString(),
      display_name: profile.display_name,
      email: profile.email,
      expires_at: expiresAt.toISOString(),
    })
    .select("id")
    .single();

  if (error || !data) throw new Error(`Failed to create session: ${error?.message}`);
  return data.id as string;
}

/**
 * Resolve the current session from the request cookie. Returns null if missing,
 * expired (and deletes the row), or invalid. Transparently refreshes the Spotify
 * access token when it has lapsed but the session itself is still alive.
 */
export async function getSession(req: NextRequest): Promise<ActiveSession | null> {
  const id = req.cookies.get(SESSION_COOKIE)?.value;
  if (!id) return null;

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("spotify_sessions")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;

  const expiresAt = new Date(data.expires_at);
  if (expiresAt.getTime() <= Date.now()) {
    await supabase.from("spotify_sessions").delete().eq("id", id);
    return null;
  }

  let tokens: SpotifyTokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: new Date(data.spotify_expires_at).getTime(),
  };

  // Refresh the Spotify access token if it has expired but the session is still valid.
  if (tokens.expiresAt <= Date.now() && tokens.refreshToken) {
    const refreshed = await refreshAccessToken(tokens.refreshToken);
    tokens = {
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken ?? tokens.refreshToken,
      expiresAt: refreshed.expiresAt,
    };
    await supabase
      .from("spotify_sessions")
      .update({
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        spotify_expires_at: new Date(tokens.expiresAt).toISOString(),
      })
      .eq("id", id);
  }

  return {
    id,
    tokens,
    profile: { display_name: data.display_name, email: data.email },
    expiresAt,
  };
}

export async function destroySession(id: string): Promise<void> {
  await getServiceClient().from("spotify_sessions").delete().eq("id", id);
}

export function setSessionCookie(res: NextResponse, id: string) {
  res.cookies.set(SESSION_COOKIE, id, cookieOpts);
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", { ...cookieOpts, maxAge: 0 });
}
