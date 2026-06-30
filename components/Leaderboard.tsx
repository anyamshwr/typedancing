"use client";

import { useEffect, useState } from "react";
import { appUrl } from "@/lib/config";
import { MODES } from "@/lib/modes";
import type { LeaderboardEntry, ModeId } from "@/lib/types";

const MODE_LABELS: Record<string, string> = Object.fromEntries(
  MODES.map((m) => [m.id, m.label]),
);

export default function Leaderboard() {
  const [filter, setFilter] = useState<ModeId | "all">("all");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const qs = filter === "all" ? "" : `?mode=${filter}`;
    fetch(appUrl(`/api/leaderboard${qs}`))
      .then((r) => r.json())
      .then((d) => {
        if (active) setEntries(d.entries ?? []);
      })
      .catch(() => active && setEntries([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [filter]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          all modes
        </FilterChip>
        {MODES.map((m) => (
          <FilterChip
            key={m.id}
            active={filter === m.id}
            onClick={() => setFilter(m.id)}
          >
            {m.label}
          </FilterChip>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="grid grid-cols-[2.5rem_1fr_5rem_5rem_7rem] gap-2 border-b border-ink/20 bg-cream-deep px-4 py-2 text-xs">
          <span className="eyebrow text-ink-faint">#</span>
          <span className="eyebrow text-ink-faint">name</span>
          <span className="eyebrow text-ink-faint">wpm</span>
          <span className="eyebrow text-ink-faint">acc</span>
          <span className="eyebrow text-ink-faint">mode</span>
        </div>

        {loading ? (
          <p className="px-4 py-6 text-sm text-ink-faint">loading scores…</p>
        ) : entries.length === 0 ? (
          <p className="px-4 py-6 text-sm text-ink-faint">
            no scores yet — be the first.
          </p>
        ) : (
          entries.map((e, i) => (
            <div
              key={e.id}
              className="grid grid-cols-[2.5rem_1fr_5rem_5rem_7rem] items-center gap-2 border-b border-ink/10 px-4 py-2 text-sm last:border-b-0"
            >
              <span
                className={`font-display font-bold ${
                  i === 0 ? "text-hotpink" : i < 3 ? "text-electric" : "text-ink-faint"
                }`}
              >
                {i + 1}
              </span>
              <span className="truncate font-bold">{e.display_name}</span>
              <span className="font-display font-bold text-electric">{e.wpm}</span>
              <span className="text-ink-soft">{e.accuracy}%</span>
              <span className="text-xs text-ink-faint">
                {MODE_LABELS[e.mode] ?? e.mode}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
        active ? "border-ink bg-ink text-cream" : "border-ink/30 hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}
