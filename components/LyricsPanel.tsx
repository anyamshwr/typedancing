"use client";

import { useState } from "react";
import type { SpotifyTrack } from "@/lib/types";

export type LyricsStatus = "idle" | "loading" | "found" | "notfound";

/**
 * Controls + status for the "Song lyrics" mode. The actual typing surface is
 * rendered by the page once the lyrics text is set; this panel handles fetching
 * state and the paste fallback (used when a song isn't found, or with no Spotify).
 */
export default function LyricsPanel({
  track,
  status,
  connected,
  onRetry,
  onPaste,
}: {
  track: SpotifyTrack | null;
  status: LyricsStatus;
  connected: boolean;
  onRetry: () => void;
  onPaste: (text: string) => void;
}) {
  const [pasted, setPasted] = useState("");
  const showPaste = status === "notfound" || status === "idle" || !track;

  return (
    <div className="card flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="eyebrow text-ink-faint">Song lyrics</span>
        {track && status !== "loading" && (
          <button onClick={onRetry} className="text-xs text-electric underline">
            re-fetch
          </button>
        )}
      </div>

      {!track && (
        <p className="text-sm text-ink-soft">
          {connected
            ? "Pick a song from your top 5 on the right to load its lyrics — or paste any lyrics below."
            : "Connect Spotify and pick a song to auto-load lyrics — or just paste any lyrics below."}
        </p>
      )}
      {track && status === "loading" && (
        <p className="text-sm text-ink-soft">
          fetching lyrics for <b>{track.name}</b>…
        </p>
      )}
      {track && status === "found" && (
        <p className="text-sm">
          now typing: <b>{track.name}</b>{" "}
          <span className="text-ink-faint">— {track.artists}</span>
        </p>
      )}
      {track && status === "notfound" && (
        <p className="text-sm text-hotpink">
          couldn’t find lyrics for “{track.name}”. Try re-fetch, or paste them below.
        </p>
      )}

      {showPaste && (
        <div className="flex flex-col gap-2">
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={3}
            placeholder="paste lyrics…"
            className="w-full rounded-md border border-ink/40 bg-cream p-3 text-sm outline-none focus:border-electric"
          />
          <button
            onClick={() => pasted.trim() && onPaste(pasted.trim())}
            disabled={!pasted.trim()}
            className="self-start rounded-md border border-ink bg-electric px-4 py-1.5 text-sm font-bold text-cream disabled:opacity-50"
          >
            use these lyrics
          </button>
        </div>
      )}

      <p className="text-[0.65rem] text-ink-faint">
        lyrics via LRCLIB · line breaks are flattened for typing
      </p>
    </div>
  );
}
