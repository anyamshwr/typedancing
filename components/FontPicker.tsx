"use client";

import { TYPING_FONTS } from "@/lib/fonts";

// Font preference is component-local state only (not persisted server-side, per spec).
export default function FontPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="eyebrow text-ink-faint">Typing font</span>
      <div className="flex flex-wrap gap-2">
        {TYPING_FONTS.map((f) => {
          const active = f.id === value;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onChange(f.id)}
              style={{ fontFamily: f.cssVar }}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                active
                  ? "border-ink bg-ink text-cream"
                  : "border-ink/30 hover:border-ink"
              }`}
              title={`${f.label} · ${f.category}`}
            >
              {f.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
