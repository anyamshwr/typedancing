/**
 * The 6 selectable typing-test fonts.
 *
 * These map to CSS variables defined in app/globals.css and loaded in app/layout.tsx.
 * They are PLACEHOLDER picks (one each: sans / serif / mono / slab / handwriting /
 * condensed) chosen to feel distinct. To swap one later:
 *   1. change the next/font import in app/layout.tsx
 *   2. update the matching `cssVar` token below
 * The rest of the app references fonts only through this list, so nothing else changes.
 */

export interface TypingFont {
  id: string;
  label: string;
  /** Tailwind/CSS font-family value used inline on the typing surface. */
  cssVar: string;
  category: string;
}

export const TYPING_FONTS: TypingFont[] = [
  { id: "sans", label: "Inter", cssVar: "var(--font-type-sans)", category: "sans" },
  { id: "serif", label: "Lora", cssVar: "var(--font-type-serif)", category: "serif" },
  { id: "mono", label: "JetBrains Mono", cssVar: "var(--font-type-mono)", category: "mono" },
  { id: "slab", label: "Roboto Slab", cssVar: "var(--font-type-slab)", category: "slab" },
  { id: "hand", label: "Caveat", cssVar: "var(--font-type-hand)", category: "handwriting" },
  { id: "cond", label: "Oswald", cssVar: "var(--font-type-cond)", category: "condensed" },
];

export const DEFAULT_FONT_ID = "mono";
