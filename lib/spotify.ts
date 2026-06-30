import "server-only";
import type { SpotifyTrack } from "./types";

/**
 * Spotify Authorization Code flow helpers — SERVER ONLY.
 * The client secret lives exclusively here and in env vars; it is never sent to
 * the browser. The browser only ever hits our own /api/spotify/* routes.
 */

export const SPOTIFY_SCOPES = [
  "user-top-read",
  "user-read-recently-played",
  "user-read-email",
].join(" ");

const AUTH_BASE = "https://accounts.spotify.com";
const API_BASE = "https://api.spotify.com/v1";

function clientId() {
  const id = process.env.SPOTIFY_CLIENT_ID;
  if (!id) throw new Error("SPOTIFY_CLIENT_ID is not set");
  return id;
}
function clientSecret() {
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!secret) throw new Error("SPOTIFY_CLIENT_SECRET is not set");
  return secret;
}
function redirectUri() {
  const uri = process.env.SPOTIFY_REDIRECT_URI;
  if (!uri) throw new Error("SPOTIFY_REDIRECT_URI is not set");
  return uri;
}

export interface SpotifyTokens {
  accessToken: string;
  refreshToken: string | null;
  /** Unix ms when the access token expires. */
  expiresAt: number;
}

export function getAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId(),
    scope: SPOTIFY_SCOPES,
    redirect_uri: redirectUri(),
    state,
    show_dialog: "false",
  });
  return `${AUTH_BASE}/authorize?${params.toString()}`;
}

function basicAuthHeader() {
  const creds = Buffer.from(`${clientId()}:${clientSecret()}`).toString("base64");
  return `Basic ${creds}`;
}

async function tokenRequest(body: URLSearchParams): Promise<SpotifyTokens> {
  const res = await fetch(`${AUTH_BASE}/api/token`, {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Spotify token request failed: ${res.status} ${await res.text()}`);
  }
  const json = await res.json();
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token ?? null,
    expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
  };
}

export function exchangeCode(code: string): Promise<SpotifyTokens> {
  return tokenRequest(
    new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri(),
    }),
  );
}

export function refreshAccessToken(refreshToken: string): Promise<SpotifyTokens> {
  return tokenRequest(
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  );
}

async function apiGet<T>(accessToken: string, path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Spotify API ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export interface SpotifyProfile {
  display_name: string | null;
  email: string | null;
}

export function getProfile(accessToken: string): Promise<SpotifyProfile> {
  return apiGet<SpotifyProfile>(accessToken, "/me");
}

/**
 * "What you've been looping" data source.
 *
 * NOTE: Spotify has no true "last 2 weeks" endpoint. `time_range=short_term` is the
 * closest available — it's an ~4-week rolling window of top tracks. (medium_term ≈ 6
 * months, long_term ≈ several years.) We surface short_term as the weekly/monthly vibe.
 */
export async function getTopTracks(
  accessToken: string,
  limit = 5,
): Promise<SpotifyTrack[]> {
  const data = await apiGet<{ items: SpotifyRawTrack[] }>(
    accessToken,
    `/me/top/tracks?time_range=short_term&limit=${limit}`,
  );
  return (data.items ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    artists: (t.artists ?? []).map((a) => a.name).join(", "),
    albumImage: t.album?.images?.[0]?.url ?? null,
  }));
}

interface SpotifyRawTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { images: { url: string }[] };
}
