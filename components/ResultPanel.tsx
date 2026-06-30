"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { appUrl } from "@/lib/config";
import { getMode } from "@/lib/modes";
import type { SpotifyTrack, TestResult } from "@/lib/types";

/**
 * Post-test screen: big result stats, a designed shareable poster (rendered to PNG
 * client-side via html-to-image), and leaderboard submission.
 */
export default function ResultPanel({
  result,
  tracks,
  spotifyName,
  onRestart,
}: {
  result: TestResult;
  tracks: SpotifyTrack[];
  spotifyName?: string | null;
  onRestart: () => void;
}) {
  const posterRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const modeLabel = getMode(result.mode).label;

  const downloadPoster = async () => {
    if (!posterRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(posterRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#faf4e8",
      });
      const a = document.createElement("a");
      a.download = `typedancing-${result.wpm}wpm.png`;
      a.href = dataUrl;
      a.click();
    } catch (e) {
      console.error("Poster export failed:", e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      {/* left: the poster (also the thing we export) */}
      <div
        ref={posterRef}
        className="card relative overflow-hidden p-7"
        style={{ borderWidth: "2px" }}
      >
        <Doodle className="absolute right-4 top-4 text-hotpink" />
        <p className="font-display text-2xl font-bold tracking-tight">
          Type<span className="text-hotpink">Dancing</span>
        </p>
        <p className="eyebrow text-ink-faint">{modeLabel} result</p>

        <div className="mt-5 flex items-end gap-6">
          <div>
            <div className="font-display text-7xl font-bold leading-none text-electric">
              {result.wpm}
            </div>
            <div className="eyebrow text-ink-faint">words / min</div>
          </div>
          <div className="pb-1">
            <div className="font-display text-4xl font-bold leading-none">
              {result.accuracy}%
            </div>
            <div className="eyebrow text-ink-faint">accuracy</div>
          </div>
        </div>

        <div className="mt-5 border-t border-ink/15 pt-4">
          <p className="eyebrow mb-2 text-ink-faint">
            {tracks.length > 0 ? "on loop this month" : "no songs connected"}
          </p>
          {tracks.length > 0 ? (
            <ol className="flex flex-col gap-1.5">
              {tracks.slice(0, 5).map((t, i) => (
                <li key={t.id} className="flex items-center gap-2 text-sm">
                  <span className="font-display font-bold text-hotpink">
                    {i + 1}
                  </span>
                  <span className="truncate">
                    <span className="font-bold">{t.name}</span>
                    <span className="text-ink-faint"> — {t.artists}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-ink-faint">
              connect Spotify next time to print your weekly rotation here.
            </p>
          )}
        </div>

        <p className="mt-5 text-[0.65rem] text-ink-faint">
          boredbutton.com/typedancing · {new Date().toLocaleDateString()}
        </p>
      </div>

      {/* right: actions */}
      <div className="flex flex-col gap-4">
        <div className="card p-5">
          <p className="eyebrow text-ink-faint">nice run{spotifyName ? `, ${spotifyName}` : ""}</p>
          <p className="mt-1 font-display text-xl font-bold">
            {result.wpm} wpm · {result.accuracy}% acc
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={downloadPoster}
              disabled={downloading}
              className="rounded-md border border-ink bg-ink px-4 py-2 text-sm font-bold text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              {downloading ? "rendering…" : "↓ download poster"}
            </button>
            <button
              onClick={onRestart}
              className="rounded-md border border-ink bg-cream px-4 py-2 text-sm font-bold transition-transform hover:-translate-y-0.5"
            >
              ↻ go again
            </button>
          </div>
        </div>

        <ScoreForm result={result} defaultName={spotifyName ?? ""} />
      </div>
    </div>
  );
}

function ScoreForm({
  result,
  defaultName,
}: {
  result: TestResult;
  defaultName: string;
}) {
  const [name, setName] = useState(defaultName);
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState("saving");
    try {
      const res = await fetch(appUrl("/api/leaderboard"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: trimmed,
          wpm: result.wpm,
          accuracy: result.accuracy,
          mode: result.mode,
        }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="card p-5">
      <p className="eyebrow text-ink-faint">add to leaderboard</p>
      {state === "done" ? (
        <div className="mt-2">
          <p className="font-display text-lg font-bold text-good">saved! ✓</p>
          <a
            href={appUrl("/leaderboard")}
            className="text-sm text-electric underline"
          >
            see where you landed →
          </a>
        </div>
      ) : (
        <>
          <div className="mt-2 flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              placeholder="display name"
              className="min-w-0 flex-1 rounded-md border border-ink/40 bg-cream px-3 py-2 text-sm outline-none focus:border-electric"
            />
            <button
              onClick={submit}
              disabled={state === "saving" || !name.trim()}
              className="rounded-md border border-ink bg-hotpink px-4 py-2 text-sm font-bold text-cream disabled:opacity-50"
            >
              {state === "saving" ? "…" : "submit"}
            </button>
          </div>
          {state === "error" && (
            <p className="mt-2 text-xs text-hotpink">
              couldn’t save — check Supabase env vars and try again.
            </p>
          )}
          <p className="mt-2 text-[0.65rem] text-ink-faint">
            no account needed — just a name. stored permanently.
          </p>
        </>
      )}
    </div>
  );
}

function Doodle({ className = "" }: { className?: string }) {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" className={className} aria-hidden>
      <path
        d="M17 2l3.2 9.4L30 12l-7.6 6 3 9.5L17 21.8 8.6 27.5l3-9.5L4 12l9.8-.6L17 2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
