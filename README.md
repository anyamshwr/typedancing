# TypeDancing

**Type to your favorite songs.** A Spotify-connected typing test — pick a track
you've been looping as ambience, choose a font, race the clock, then print a
shareable poster with your WPM and your top 5 of the month.

A personal project, built to live at a subpath of **boredbutton.com**
(`/typedancing`).

> The song is optional ambience — it does **not** sync to your typing. Typing and
> leaderboard scores work fully without Spotify connected.

---

## Stack

- **Next.js** (App Router) + TypeScript
- **Tailwind CSS v4**
- **Supabase** (Postgres) — leaderboard + server-side Spotify session storage
- **Vercel** — deploy target
- `html-to-image` for the client-side shareable poster

## Features

- **Spotify OAuth** (Authorization Code flow) with `user-top-read`,
  `user-read-recently-played`, `user-read-email`. Tokens are stored **server-side**
  against a short-lived session (1 hour **or** browser close, whichever first — a
  session cookie, never `localStorage`). The client secret never reaches the browser.
- **Typing modes:** 30s / 1m / 3m / 5m timed, a looser "speed practice" mode, and a
  "custom text" mode (curated public-domain snippets or paste-your-own). Live WPM,
  accuracy %, per-character error highlighting, restart.
- **Song theme:** pick from your Spotify top 5 (`short_term`) as session ambience,
  embedded via Spotify's iframe and styled as a small spinning **vinyl record**.
- **Font picker:** 6 distinct Google Fonts for the typing surface (separate from the
  UI typography).
- **Leaderboard:** permanent Supabase storage (display name, WPM, accuracy, mode,
  timestamp), filterable by mode. No auth — just a name.
- **Shareable poster:** after a run, download a designed PNG card with your stats and
  top 5 tracks.

> **Note on "what you've been looping":** Spotify has no true "last 2 weeks" endpoint.
> We use `time_range=short_term`, an ~4-week rolling window — the closest available.

---

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

For Spotify OAuth locally, use `http://127.0.0.1:3000` (Spotify no longer accepts
`localhost` as a redirect host). Open the app at **http://127.0.0.1:3000**.

---

## ✅ Setup checklist

### 1. Spotify Developer app

1. [ ] Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
       and **Create app**.
2. [ ] Name it (e.g. *TypeDancing*) and add a description. App/website URL can be
       `https://boredbutton.com/typedancing`.
3. [ ] Under **Redirect URIs**, add BOTH:
       - `http://127.0.0.1:3000/api/spotify/callback` (local dev)
       - `https://boredbutton.com/typedancing/api/spotify/callback` (production)
4. [ ] Set **Which API/SDKs** to **Web API**.
5. [ ] Save. Copy the **Client ID** and **Client Secret**.
6. [ ] Put them in your env as `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET`, and set
       `SPOTIFY_REDIRECT_URI` to the matching environment's callback URL above.
7. [ ] While the app is in *Development mode*, Spotify only allows users you add under
       **User Management**. Add your own Spotify account's email there.

> Scopes used: `user-top-read`, `user-read-recently-played`, `user-read-email`.
> They are requested automatically during login — nothing to configure in the dashboard.

### 2. Supabase

1. [ ] Create a project at [supabase.com](https://supabase.com).
2. [ ] In the **SQL Editor**, run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
       (creates the `leaderboard` and `spotify_sessions` tables + RLS).
3. [ ] In **Settings → API**, copy the **Project URL**, the **anon public** key, and the
       **service_role** key.
4. [ ] Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
       `SUPABASE_SERVICE_ROLE_KEY` in your env.

> The app reads/writes via the **service-role** key on the server only. The
> `spotify_sessions` table has RLS enabled with no public policies, so tokens are never
> reachable from the browser.

### 3. Vercel deploy

1. [ ] Import the repo at [vercel.com/new](https://vercel.com/new).
2. [ ] Add all environment variables from `.env.example` (set
       `NEXT_PUBLIC_BASE_PATH=/typedancing` and the production `SPOTIFY_REDIRECT_URI`).
3. [ ] Deploy. To serve under `boredbutton.com/typedancing`, point that path at this
       deployment (e.g. via a rewrite/proxy from the main boredbutton.com site, or a
       Vercel multi-zone setup). `basePath` is already wired to `NEXT_PUBLIC_BASE_PATH`.

---

## Environment variables

See [`.env.example`](.env.example) for the full list with inline notes.

| Variable | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | client | `/typedancing` in prod, empty locally |
| `SPOTIFY_CLIENT_ID` | server | from Spotify dashboard |
| `SPOTIFY_CLIENT_SECRET` | server | **secret** |
| `SPOTIFY_REDIRECT_URI` | server | must match a registered Redirect URI exactly |
| `NEXT_PUBLIC_SUPABASE_URL` | client | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client | anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | server | **secret**, bypasses RLS |

---

## Project structure & swap points

```
app/
  page.tsx                 # main app (mode/font/song setup + test + result)
  leaderboard/page.tsx     # leaderboard view
  api/spotify/*            # OAuth login/callback/logout/me/top-tracks (secret stays here)
  api/leaderboard/route.ts # GET (filterable) + POST score
components/                # TypingTest, VinylPlayer, ResultPanel, etc.
lib/
  spotify.ts               # server-only Spotify helpers
  session.ts               # server-side session + token storage
  supabase.ts              # server-only service-role client
  fonts.ts                 # the 6 selectable typing fonts (swappable)
  texts/monologues.json    # curated custom-text library (PLACEHOLDERS — swap me)
supabase/migrations/       # SQL schema
```

Intentional swap points:

- **Curated text** — replace `lib/texts/monologues.json` (placeholders today) with real
  public-domain snippets. Nothing else changes.
- **Typing fonts** — swap any of the 6 in `app/layout.tsx` + `lib/fonts.ts`.
- **Vinyl player** — `components/VinylPlayer.tsx` marks where the Spotify **Web Playback
  SDK** (Premium-only, true programmatic play/pause + spin sync) could replace the
  simple iframe embed without restructuring the app.

---

## Notes

- Optimized for **desktop/laptop** — the primary use case for a typing test.
- Built as a personal project; not affiliated with Spotify.
