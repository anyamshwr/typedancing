"use client";

import { appUrl } from "@/lib/config";
import type { SessionInfo } from "@/lib/types";

export default function ConnectSpotify({
  session,
  onDisconnect,
}: {
  session: SessionInfo | null;
  onDisconnect: () => void;
}) {
  if (session?.connected) {
    return (
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-2 text-sm">
          <span className="inline-block h-2 w-2 rounded-full bg-good" />
          <span className="text-ink-soft">
            Spotify connected
            {session.displayName ? ` · ${session.displayName}` : ""}
          </span>
        </span>
        <button
          onClick={onDisconnect}
          className="rounded-md border border-ink/30 px-2.5 py-1 text-xs hover:border-ink"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <a
      href={appUrl("/api/spotify/login")}
      className="inline-flex items-center gap-2 rounded-md border border-ink bg-ink px-4 py-2 text-sm font-bold text-cream transition-transform hover:-translate-y-0.5"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.52 17.34c-.24.36-.66.48-1.02.24-2.82-1.74-6.36-2.1-10.56-1.14-.42.12-.78-.18-.9-.54-.12-.42.18-.78.54-.9 4.56-1.02 8.52-.6 11.64 1.32.42.18.48.66.3 1.02zm1.44-3.3c-.3.42-.84.6-1.26.3-3.24-1.98-8.16-2.58-11.94-1.38-.48.12-1.02-.12-1.14-.6-.12-.48.12-1.02.6-1.14 4.38-1.32 9.78-.66 13.5 1.62.36.18.54.78.24 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.1 9.3c-.6.18-1.2-.18-1.38-.72-.18-.6.18-1.2.72-1.38 4.32-1.32 11.4-1.02 15.9 1.62.54.3.72 1.02.42 1.56-.3.42-1.02.66-1.56.36z" />
      </svg>
      Connect Spotify
    </a>
  );
}
