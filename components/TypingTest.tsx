"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModeDef } from "@/lib/modes";
import { computeResult } from "@/lib/wpm";
import type { TestResult } from "@/lib/types";

/**
 * Core typing-test engine.
 *
 * Mechanics: live WPM (5 chars = 1 word), keystroke-based accuracy, per-character
 * error highlighting, and restart. Timed modes count down a fixed duration; practice
 * and custom modes finish when the target text is fully typed.
 *
 * Accuracy is keystroke-based (every printable key counts; backspacing to fix an
 * error does NOT erase the earlier mistake), matching typical typing-test scoring.
 *
 * The mutable run data lives in `sessionRef` (the source of truth for the timer and
 * the final tally); the matching React state exists purely to drive rendering.
 */
export default function TypingTest({
  mode,
  text,
  fontCssVar,
  onComplete,
  onRestart,
}: {
  mode: ModeDef;
  text: string;
  fontCssVar: string;
  onComplete: (result: TestResult) => void;
  onRestart: () => void;
}) {
  const [typed, setTyped] = useState("");
  const [keystrokes, setKeystrokes] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [focused, setFocused] = useState(true);
  const [now, setNow] = useState(0);

  const sessionRef = useRef({
    typed: "",
    keystrokes: 0,
    errors: 0,
    startedAt: null as number | null,
    finished: false,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const isTimed = mode.kind === "timed";
  const duration = mode.seconds ?? 0;

  const finish = useCallback(() => {
    const s = sessionRef.current;
    if (s.finished) return;
    s.finished = true;
    setFinished(true);

    const elapsed = s.startedAt ? (Date.now() - s.startedAt) / 1000 : 0;
    const durationSeconds = isTimed ? duration : elapsed;

    onComplete(
      computeResult({
        correctChars: s.keystrokes - s.errors,
        incorrectChars: s.errors,
        totalTyped: s.keystrokes,
        durationSeconds,
        mode: mode.id,
        loose: mode.kind === "practice",
      }),
    );
  }, [duration, isTimed, mode.id, mode.kind, onComplete]);

  // Steady clock for timed modes + live-stat refresh. Deps are stable across
  // keystrokes, so the interval isn't torn down on every key.
  useEffect(() => {
    if (startedAt == null || finished) return;
    const id = setInterval(() => {
      setNow(Date.now());
      if (isTimed && (Date.now() - startedAt) / 1000 >= duration) finish();
    }, 200);
    return () => clearInterval(id);
  }, [startedAt, finished, isTimed, duration, finish]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const s = sessionRef.current;
      if (s.finished) return;
      const { key } = e;

      if (key === "Backspace") {
        e.preventDefault();
        s.typed = s.typed.slice(0, -1);
        setTyped(s.typed);
        return;
      }
      // Only printable single characters advance the test.
      if (key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();

      if (s.typed.length >= text.length) return;

      if (s.startedAt == null) {
        s.startedAt = Date.now();
        setStartedAt(s.startedAt);
      }

      const correct = key === text[s.typed.length];
      s.keystrokes += 1;
      setKeystrokes(s.keystrokes);
      if (!correct) {
        s.errors += 1;
        setErrors(s.errors);
      }
      s.typed += key;
      setTyped(s.typed);

      // Practice / custom: finish once the snippet is fully typed.
      if (!isTimed && s.typed.length >= text.length) finish();
    },
    [text, isTimed, finish],
  );

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  const reset = () => {
    sessionRef.current = {
      typed: "",
      keystrokes: 0,
      errors: 0,
      startedAt: null,
      finished: false,
    };
    setTyped("");
    setKeystrokes(0);
    setErrors(0);
    setStartedAt(null);
    setFinished(false);
    setNow(0);
    onRestart();
    setTimeout(() => containerRef.current?.focus(), 0);
  };

  // --- live stats (render reads only state, never the ref) ---
  const elapsed = startedAt ? (now - startedAt) / 1000 : 0;
  const liveCorrect = keystrokes - errors;
  const liveWpm =
    elapsed > 1 ? Math.max(Math.round(liveCorrect / 5 / (elapsed / 60)), 0) : 0;
  const liveAcc =
    keystrokes > 0 ? Math.round((liveCorrect / keystrokes) * 100) : 100;
  const remaining = isTimed ? Math.max(Math.ceil(duration - elapsed), 0) : null;
  const progress = isTimed
    ? Math.min(elapsed / duration, 1)
    : text.length
      ? typed.length / text.length
      : 0;

  const chars = useMemo(() => text.split(""), [text]);

  return (
    <div className="flex flex-col gap-4">
      {/* stat bar */}
      <div className="flex items-center gap-6">
        <Stat label="wpm" value={liveWpm} accent="electric" />
        <Stat label="acc" value={`${liveAcc}%`} />
        <div className="ml-auto">
          <TimerRing
            progress={progress}
            label={
              remaining != null ? `${remaining}s` : `${Math.round(progress * 100)}%`
            }
          />
        </div>
      </div>

      {/* typing surface */}
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="card relative cursor-text p-6 outline-none focus:border-electric"
        style={{ fontFamily: fontCssVar }}
      >
        {!focused && !finished && (
          <div className="absolute inset-0 z-10 grid place-items-center rounded-[0.7rem] bg-cream/70 backdrop-blur-[1px]">
            <span className="card px-3 py-1.5 text-sm">click here to focus</span>
          </div>
        )}
        <p className="select-none text-2xl leading-relaxed tracking-wide">
          {chars.map((ch, i) => {
            let cls = "text-ink-faint";
            if (i < typed.length) {
              cls = typed[i] === ch ? "text-ink" : "text-hotpink underline";
            }
            const isCaret = i === typed.length;
            const wrongSpace = ch === " " && i < typed.length && typed[i] !== ch;
            return (
              <span key={i} className={cls}>
                {isCaret && (
                  <span className="caret-blink border-l-2 border-electric" />
                )}
                {wrongSpace ? <span className="bg-hotpink/30">&nbsp;</span> : ch}
              </span>
            );
          })}
          {typed.length >= chars.length && (
            <span className="caret-blink border-l-2 border-electric" />
          )}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="rounded-md border border-ink bg-cream px-4 py-1.5 text-sm font-bold transition-transform hover:-translate-y-0.5"
        >
          ↻ restart
        </button>
        <span className="text-xs text-ink-faint">
          start typing to begin · Backspace to fix · restart for a fresh run
        </span>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: "electric" | "hotpink";
}) {
  const color =
    accent === "electric"
      ? "text-electric"
      : accent === "hotpink"
        ? "text-hotpink"
        : "text-ink";
  return (
    <div className="flex flex-col">
      <span className="eyebrow text-ink-faint">{label}</span>
      <span className={`font-display text-3xl font-bold leading-none ${color}`}>
        {value}
      </span>
    </div>
  );
}

function TimerRing({ progress, label }: { progress: number; label: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-16 w-16">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--color-ink)"
          strokeOpacity="0.15"
          strokeWidth="4"
        />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--color-electric)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress)}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-sm font-bold">
        {label}
      </span>
    </div>
  );
}
