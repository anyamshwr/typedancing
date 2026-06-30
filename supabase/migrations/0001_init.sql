-- TypeDancing — initial schema
-- Apply via the Supabase SQL editor, or `supabase db push` if using the CLI.

-- ---------------------------------------------------------------------------
-- Leaderboard: permanent storage, decoupled from Spotify. No auth required —
-- a display name is entered once per session and submitted with each score.
-- ---------------------------------------------------------------------------
create table if not exists public.leaderboard (
  id           uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 24),
  wpm          integer not null check (wpm >= 0 and wpm <= 400),
  accuracy     numeric(5, 1) not null check (accuracy >= 0 and accuracy <= 100),
  mode         text not null,
  created_at   timestamptz not null default now()
);

create index if not exists leaderboard_mode_wpm_idx
  on public.leaderboard (mode, wpm desc);

-- ---------------------------------------------------------------------------
-- Spotify sessions: server-side token store. Tokens are NEVER exposed to the
-- browser; the browser only holds the random `id` in a session cookie.
-- `expires_at` enforces the 1-hour hard cap independently of the cookie.
-- ---------------------------------------------------------------------------
create table if not exists public.spotify_sessions (
  id                 uuid primary key default gen_random_uuid(),
  access_token       text not null,
  refresh_token      text,
  spotify_expires_at timestamptz not null,
  display_name       text,
  email              text,
  expires_at         timestamptz not null,
  created_at         timestamptz not null default now()
);

create index if not exists spotify_sessions_expires_idx
  on public.spotify_sessions (expires_at);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- The app talks to the DB exclusively via the service-role key (server-side),
-- which bypasses RLS. We still enable RLS as defense-in-depth:
--   * leaderboard: allow anonymous SELECT + INSERT (safe public data) so a
--     future client-side anon read still works.
--   * spotify_sessions: RLS on with NO policies => anon/public can touch nothing.
-- ---------------------------------------------------------------------------
alter table public.leaderboard enable row level security;
alter table public.spotify_sessions enable row level security;

drop policy if exists "leaderboard public read" on public.leaderboard;
create policy "leaderboard public read"
  on public.leaderboard for select
  to anon, authenticated
  using (true);

drop policy if exists "leaderboard public insert" on public.leaderboard;
create policy "leaderboard public insert"
  on public.leaderboard for insert
  to anon, authenticated
  with check (char_length(display_name) between 1 and 24);

-- Optional housekeeping helper: delete expired sessions. Call from a scheduled
-- job (pg_cron) or rely on lazy deletion in lib/session.ts (getSession).
create or replace function public.purge_expired_spotify_sessions()
returns void language sql as $$
  delete from public.spotify_sessions where expires_at < now();
$$;
