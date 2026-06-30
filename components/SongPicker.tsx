"use client";

import type { SpotifyTrack } from "@/lib/types";

export default function SongPicker({
  tracks,
  selectedId,
  onSelect,
  loading,
}: {
  tracks: SpotifyTrack[];
  selectedId: string | null;
  onSelect: (track: SpotifyTrack | null) => void;
  loading?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="eyebrow text-ink-faint">
          Your top 5 — last ~4 weeks
        </span>
        <span className="sticky-tag rounded bg-hotpink px-1.5 py-0.5 text-[0.6rem] font-bold text-cream">
          on loop
        </span>
      </div>

      {loading ? (
        <p className="text-xs text-ink-faint">loading your tracks…</p>
      ) : tracks.length === 0 ? (
        <p className="text-xs text-ink-faint">
          No top tracks yet — connect Spotify or just type without a song.
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {tracks.map((t, i) => {
            const active = t.id === selectedId;
            return (
              <li key={t.id}>
                <button
                  onClick={() => onSelect(active ? null : t)}
                  className={`flex w-full items-center gap-3 rounded-md border px-2 py-1.5 text-left transition-colors ${
                    active
                      ? "border-electric bg-electric/10"
                      : "border-ink/20 hover:border-ink"
                  }`}
                >
                  <span className="font-display text-sm font-bold text-ink-faint">
                    {i + 1}
                  </span>
                  {t.albumImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={t.albumImage}
                      alt=""
                      className="h-9 w-9 rounded border border-ink/20 object-cover"
                    />
                  ) : (
                    <div className="h-9 w-9 rounded border border-ink/20 bg-cream-deep" />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">
                      {t.name}
                    </span>
                    <span className="block truncate text-xs text-ink-faint">
                      {t.artists}
                    </span>
                  </span>
                  {active && (
                    <span className="ml-auto text-xs font-bold text-electric">
                      ✓ theme
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
