import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Lyrics lookup for the "Song lyrics" typing mode.
 *
 * Source: LRCLIB (https://lrclib.net) — free, no API key, built for music apps and
 * reliable. Spotify's own API does NOT expose lyrics, so this is a separate provider.
 * Coverage is good but not total; when a song isn't found the client falls back to a
 * paste box. (Swap the provider here if you ever want a different source; the rest of
 * the app is unaffected. LRCLIB also returns `syncedLyrics` with timestamps, which a
 * future version could use to scroll lyrics in time with playback.)
 */

const UA = "TypeDancing (https://github.com/anyamshwr/typedancing)";

// Spotify track names carry noise for a lyrics lookup, e.g.
// "Eastside (with Halsey & Khalid)" or "Bags - Remastered". Strip it down.
function cleanTitle(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/\s*-\s*(remaster|remix|live|acoustic|radio|edit|version|mono|stereo).*$/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

interface LrcRecord {
  plainLyrics?: string | null;
  instrumental?: boolean;
}

async function lrclibGet(artist: string, title: string, signal: AbortSignal) {
  const url = `https://lrclib.net/api/get?artist_name=${encodeURIComponent(artist)}&track_name=${encodeURIComponent(title)}`;
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store", signal });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as LrcRecord | null;
  return data?.plainLyrics?.trim() || null;
}

async function lrclibSearch(artist: string, title: string, signal: AbortSignal) {
  const url = `https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`;
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store", signal });
  if (!res.ok) return null;
  const list = (await res.json().catch(() => null)) as LrcRecord[] | null;
  const hit = list?.find((r) => !r.instrumental && r.plainLyrics && r.plainLyrics.trim());
  return hit?.plainLyrics?.trim() || null;
}

export async function GET(req: NextRequest) {
  const artistRaw = req.nextUrl.searchParams.get("artist")?.trim();
  const titleRaw = req.nextUrl.searchParams.get("title")?.trim();
  if (!artistRaw || !titleRaw) {
    return NextResponse.json({ error: "missing_params" }, { status: 400 });
  }

  const primaryArtist = artistRaw.split(",")[0].trim();
  const cleaned = cleanTitle(titleRaw) || titleRaw;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    // Exact get first (most accurate), then a fuzzy search fallback.
    let lyrics = await lrclibGet(primaryArtist, cleaned, controller.signal);
    if (!lyrics) lyrics = await lrclibSearch(primaryArtist, cleaned, controller.signal);
    if (!lyrics) return NextResponse.json({ found: false });

    const normalized = lyrics.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    return NextResponse.json({ found: true, lyrics: normalized });
  } catch (e) {
    console.error("/api/lyrics failed:", e);
    return NextResponse.json({ found: false, error: "fetch_failed" });
  } finally {
    clearTimeout(timeout);
  }
}
