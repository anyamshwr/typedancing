"use client";

import { MODES } from "@/lib/modes";
import type { ModeId } from "@/lib/types";

export default function ModeSelector({
  value,
  onChange,
}: {
  value: ModeId;
  onChange: (id: ModeId) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="eyebrow text-ink-faint">Mode</span>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {MODES.map((m) => {
          const active = m.id === value;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange(m.id)}
              className={`card flex flex-col gap-0.5 px-3 py-2 text-left transition-transform hover:-translate-y-0.5 ${
                active
                  ? "border-electric bg-electric text-cream"
                  : "border-ink/40"
              }`}
            >
              <span className="font-display text-base font-bold leading-tight">
                {m.label}
              </span>
              <span
                className={`text-[0.65rem] leading-tight ${
                  active ? "text-cream/80" : "text-ink-faint"
                }`}
              >
                {m.blurb}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
