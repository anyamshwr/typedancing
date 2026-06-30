"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ConnectSpotify from "@/components/ConnectSpotify";
import ModeSelector from "@/components/ModeSelector";
import FontPicker from "@/components/FontPicker";
import SongPicker from "@/components/SongPicker";
import VinylPlayer from "@/components/VinylPlayer";
import TypingTest from "@/components/TypingTest";
import ResultPanel from "@/components/ResultPanel";
import CustomTextPicker from "@/components/CustomTextPicker";
import Toast, { type ToastData } from "@/components/Toast";
import { appUrl } from "@/lib/config";
import { getMode } from "@/lib/modes";
import { TYPING_FONTS, DEFAULT_FONT_ID } from "@/lib/fonts";
import { makePracticeSnippet, makeWordStream } from "@/lib/words";
import type { ModeId, SessionInfo, SpotifyTrack, TestResult } from "@/lib/types";

export default function Home() {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [tracksLoading, setTracksLoading] = useState(false);

  const [mode, setMode] = useState<ModeId>("time-60");
  const [fontId, setFontId] = useState(DEFAULT_FONT_ID);
  const [selectedTrack, setSelectedTrack] = useState<SpotifyTrack | null>(null);

  const [text, setText] = useState("");
  const [customText, setCustomText] = useState("");
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<TestResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);

  const font = TYPING_FONTS.find((f) => f.id === fontId) ?? TYPING_FONTS[0];
  const modeDef = getMode(mode);

  // Produce fresh target text for the current mode.
  const buildText = useCallback(
    (m: ModeId): string => {
      const def = getMode(m);
      if (def.kind === "timed") return makeWordStream();
      if (def.kind === "practice") return makePracticeSnippet();
      return customText; // custom: empty until the user picks/pastes
    },
    [customText],
  );

  // Reset the active text whenever the mode changes.
  useEffect(() => {
    setResult(null);
    setText(buildText(mode));
    setRunKey((k) => k + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const loadTracks = useCallback(async () => {
    setTracksLoading(true);
    try {
      const res = await fetch(appUrl("/api/spotify/top-tracks"));
      if (res.ok) {
        const data = await res.json();
        setTracks(data.tracks ?? []);
      }
    } catch {
      /* ignore — typing works without tracks */
    } finally {
      setTracksLoading(false);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch(appUrl("/api/spotify/me"));
      const info: SessionInfo = await res.json();
      setSession(info);
      if (info.connected) loadTracks();
    } catch {
      setSession({ connected: false });
    }
  }, [loadTracks]);

  // --- session bootstrap + Spotify connect toast (from ?spotify= redirect) ---
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const spotify = params.get("spotify");
    if (spotify === "connected") {
      setToast({
        emphasis: "Spotify connected.",
        message: "Pick a track to set your session theme.",
      });
    } else if (spotify === "denied") {
      setToast({
        message: "Spotify access was denied — you can still type without it.",
      });
    } else if (spotify === "error") {
      setToast({ message: "Something went wrong connecting Spotify. Try again." });
    }
    if (spotify) {
      window.history.replaceState({}, "", appUrl("/"));
    }
    refreshSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const disconnect = async () => {
    await fetch(appUrl("/api/spotify/logout"), { method: "POST" });
    setSession({ connected: false });
    setTracks([]);
    setSelectedTrack(null);
  };

  const handleComplete = (r: TestResult) => {
    setResult(r);
    setToast({
      emphasis: "Test complete!",
      message: "Screenshot or download your poster to share your run.",
    });
  };

  const regen = useCallback(() => setText(buildText(mode)), [buildText, mode]);

  const goAgain = () => {
    setResult(null);
    setText(buildText(mode));
    setRunKey((k) => k + 1);
  };

  const useCustom = (t: string) => {
    setCustomText(t);
    setText(t);
    setResult(null);
    setRunKey((k) => k + 1);
  };

  const showTest = text.trim().length > 0;

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      {/* header */}
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-bold tracking-tight">
            Type<span className="text-hotpink">Dancing</span>
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            type to your favorite songs
            <span className="sticky-tag ml-2 rounded bg-electric px-1.5 py-0.5 text-[0.6rem] font-bold text-cream">
              beta
            </span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/leaderboard"
            className="text-sm font-bold text-ink-soft underline-offset-4 hover:underline"
          >
            leaderboard →
          </Link>
          <ConnectSpotify session={session} onDisconnect={disconnect} />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_330px]">
        {/* left: setup + test */}
        <section className="flex flex-col gap-5">
          <div className="card flex flex-col gap-5 p-5">
            <ModeSelector value={mode} onChange={setMode} />
            <FontPicker value={fontId} onChange={setFontId} />
          </div>

          {modeDef.kind === "custom" && (
            <div className="card p-5">
              <CustomTextPicker onUse={useCustom} />
            </div>
          )}

          {result ? (
            <ResultPanel
              result={result}
              tracks={tracks}
              spotifyName={session?.displayName}
              onRestart={goAgain}
            />
          ) : showTest ? (
            <TypingTest
              key={runKey}
              mode={modeDef}
              text={text}
              fontCssVar={font.cssVar}
              onComplete={handleComplete}
              onRestart={regen}
            />
          ) : (
            <div className="card p-6 text-sm text-ink-faint">
              Pick a curated snippet or paste your own text above to begin.
            </div>
          )}
        </section>

        {/* right: song theme */}
        <aside className="flex flex-col gap-5">
          <div className="card p-5">
            {session?.connected ? (
              <SongPicker
                tracks={tracks}
                selectedId={selectedTrack?.id ?? null}
                onSelect={setSelectedTrack}
                loading={tracksLoading}
              />
            ) : (
              <div className="flex flex-col gap-2">
                <span className="eyebrow text-ink-faint">Song theme</span>
                <p className="text-sm text-ink-soft">
                  Connect Spotify to theme your session with what you&apos;ve been
                  looping. Totally optional — typing &amp; scores work without it.
                </p>
              </div>
            )}
          </div>

          <VinylPlayer track={selectedTrack} />
        </aside>
      </div>

      <footer className="mt-12 border-t border-ink/15 pt-4 text-xs text-ink-faint">
        a personal project on boredbutton.com · the song is just ambience — it
        doesn&apos;t sync to your typing
      </footer>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
}
