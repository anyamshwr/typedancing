"use client";

import { useState } from "react";
import { CURATED_SNIPPETS } from "@/lib/texts";

/**
 * Custom-text mode source: pick a curated public-domain snippet, or paste your own.
 * The curated library is swappable via lib/texts/monologues.json (placeholders today).
 */
export default function CustomTextPicker({
  onUse,
}: {
  onUse: (text: string) => void;
}) {
  const [pasted, setPasted] = useState("");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <span className="eyebrow text-ink-faint">Curated snippets</span>
        <p className="mb-2 text-[0.65rem] text-ink-faint">
          placeholder text for now — real public-domain monologues coming later
        </p>
        <div className="flex flex-col gap-2">
          {CURATED_SNIPPETS.map((s) => (
            <div key={s.id} className="card flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{s.title}</p>
                <p className="truncate text-xs text-ink-faint">{s.text}</p>
              </div>
              <button
                onClick={() => onUse(s.text)}
                className="shrink-0 rounded-md border border-ink px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-cream"
              >
                use
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <span className="eyebrow text-ink-faint">…or paste your own</span>
        <textarea
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          rows={3}
          placeholder="paste any text you want to practice…"
          className="mt-2 w-full rounded-md border border-ink/40 bg-cream p-3 text-sm outline-none focus:border-electric"
        />
        <button
          onClick={() => pasted.trim() && onUse(pasted.trim())}
          disabled={!pasted.trim()}
          className="mt-2 rounded-md border border-ink bg-electric px-4 py-1.5 text-sm font-bold text-cream disabled:opacity-50"
        >
          use this text
        </button>
      </div>
    </div>
  );
}
