import type { ModeId } from "./types";

export interface ModeDef {
  id: ModeId;
  label: string;
  /** Short blurb shown under the label. */
  blurb: string;
  /** Timed duration in seconds; null for non-timed (practice / custom / lyrics). */
  seconds: number | null;
  kind: "timed" | "practice" | "custom" | "lyrics";
}

export const MODES: ModeDef[] = [
  { id: "time-30", label: "30 sec", blurb: "quick sprint", seconds: 30, kind: "timed" },
  { id: "time-60", label: "1 min", blurb: "the classic", seconds: 60, kind: "timed" },
  { id: "time-180", label: "3 min", blurb: "settle in", seconds: 180, kind: "timed" },
  { id: "time-300", label: "5 min", blurb: "endurance", seconds: 300, kind: "timed" },
  {
    id: "practice",
    label: "Speed practice",
    blurb: "short snippets, loose scoring — built for repetition",
    seconds: null,
    kind: "practice",
  },
  {
    id: "custom",
    label: "Custom text",
    blurb: "curated monologue or paste your own",
    seconds: null,
    kind: "custom",
  },
  {
    id: "lyrics",
    label: "Song lyrics",
    blurb: "type the words to your picked track",
    seconds: null,
    kind: "lyrics",
  },
];

export function getMode(id: ModeId): ModeDef {
  return MODES.find((m) => m.id === id) ?? MODES[1];
}
