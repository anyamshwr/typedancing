"use client";

import { useState } from "react";
import type { SpotifyTrack } from "@/lib/types";

/**
 * "Now playing" element, styled as a small vinyl record.
 *
 * The record spins while `spinning` is true. Because the Spotify embed is a
 * cross-origin <iframe>, we cannot read its real play state, so spin is driven by a
 * local toggle (the v1 fallback called for in the spec). The actual audio is played
 * from the embedded iframe controls below.
 *
 * ── UPGRADE PATH ────────────────────────────────────────────────────────────────
 * To get TRUE programmatic play/pause + real spin-tied-to-playback, replace the
 * iframe below with the Spotify Web Playback SDK (https://developer.spotify.com/
 * documentation/web-playback-sdk). That SDK is Premium-only and needs the
 * `streaming` scope + an access token passed to the client. The rest of this
 * component (vinyl visual, layout, props) can stay exactly as-is — only the
 * `<iframe>` block and the `spinning` source would change.
 * ─────────────────────────────────────────────────────────────────────────────────
 */
export default function VinylPlayer({ track }: { track: SpotifyTrack | null }) {
  const [spinning, setSpinning] = useState(false);

  if (!track) {
    return (
      <div className="card flex flex-col items-center gap-3 p-5 text-center">
        <div className="relative h-40 w-40 rounded-full border border-ink/40 bg-cream-deep">
          <div className="absolute inset-0 grid place-items-center text-xs text-ink-faint">
            no song picked
          </div>
        </div>
        <p className="text-xs text-ink-faint">
          Pick a track to set the mood — totally optional.
        </p>
      </div>
    );
  }

  return (
    <div className="card flex flex-col items-center gap-4 p-5">
      <div className="relative h-44 w-44">
        {/* the disc */}
        <div
          className={`absolute inset-0 rounded-full ${spinning ? "vinyl-spinning" : ""}`}
          style={{
            background:
              "repeating-radial-gradient(circle at center, #121212 0 2px, #1d1d1d 2px 4px)",
            boxShadow: "0 6px 0 0 var(--color-ink)",
          }}
        >
          {/* album-art label in the middle of the record */}
          <div className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-2 border-cream">
            {track.albumImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={track.albumImage}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-hotpink" />
            )}
            <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream" />
          </div>
        </div>
      </div>

      <div className="text-center">
        <p className="line-clamp-1 font-display text-sm font-bold">{track.name}</p>
        <p className="line-clamp-1 text-xs text-ink-faint">{track.artists}</p>
      </div>

      <button
        onClick={() => setSpinning((s) => !s)}
        className={`rounded-full border border-ink px-4 py-1.5 text-xs font-bold transition-colors ${
          spinning ? "bg-hotpink text-cream" : "bg-cream"
        }`}
      >
        {spinning ? "❚❚ pause spin" : "▶ play spin"}
      </button>

      {/* Real audio playback via Spotify's embed. */}
      <iframe
        title={`Spotify player for ${track.name}`}
        src={`https://open.spotify.com/embed/track/${track.id}?utm_source=typedancing`}
        width="100%"
        height="80"
        frameBorder="0"
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        className="rounded-md"
      />
    </div>
  );
}
