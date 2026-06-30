import type { ModeId, TestResult } from "./types";

/**
 * Compute typing stats from a comparison of typed vs. target text.
 * WPM uses the standard "5 chars = 1 word" convention.
 *
 * `loose` (used by speed-practice) counts raw words-per-minute without the
 * accuracy penalty baked into net WPM, so repetition feels rewarding.
 */
export function computeResult(args: {
  correctChars: number;
  incorrectChars: number;
  totalTyped: number;
  durationSeconds: number;
  mode: ModeId;
  loose?: boolean;
}): TestResult {
  const { correctChars, incorrectChars, totalTyped, durationSeconds, mode } = args;
  const minutes = Math.max(durationSeconds, 1) / 60;

  const rawWpm = Math.round(totalTyped / 5 / minutes);
  const netWpm = Math.round(correctChars / 5 / minutes);
  const accuracy =
    totalTyped > 0 ? Math.round((correctChars / totalTyped) * 1000) / 10 : 100;

  return {
    wpm: Math.max(args.loose ? rawWpm : netWpm, 0),
    rawWpm: Math.max(rawWpm, 0),
    accuracy,
    mode,
    correctChars,
    incorrectChars,
    totalTyped,
    durationSeconds: Math.round(durationSeconds),
  };
}
