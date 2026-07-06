/** Shared domain types for TypeDancing. */

export type ModeId =
  | "time-30"
  | "time-60"
  | "time-180"
  | "time-300"
  | "practice"
  | "custom"
  | "lyrics";

export interface TestResult {
  wpm: number;
  rawWpm: number;
  accuracy: number; // 0-100
  mode: ModeId;
  correctChars: number;
  incorrectChars: number;
  totalTyped: number;
  durationSeconds: number;
}

/** A single Spotify track, trimmed to what the UI/poster needs. */
export interface SpotifyTrack {
  id: string;
  name: string;
  artists: string;
  albumImage: string | null;
}

/** Public session info exposed to the client (NEVER includes tokens). */
export interface SessionInfo {
  connected: boolean;
  displayName?: string | null;
  email?: string | null;
  expiresAt?: string | null;
}

/** A leaderboard row as stored/returned by the API. */
export interface LeaderboardEntry {
  id: string;
  display_name: string;
  wpm: number;
  accuracy: number;
  mode: ModeId;
  created_at: string;
}
