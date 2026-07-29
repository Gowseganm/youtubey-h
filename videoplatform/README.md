# Viewport

A video-sharing platform built with Next.js 14 (App Router), Tailwind CSS,
Supabase (auth + Postgres + realtime), and Cloudinary (video/image storage).

## What's real vs. what needs your own setup

Everything in this codebase runs against real services once you provide
credentials — there is no mock data or placeholder logic. Two features need
infrastructure beyond what's included here, because they require paid,
account-specific third-party providers:

1. **Live video ingest.** The `live_streams` table, chat, and viewer page are
   fully built. Actual RTMP broadcasting (turning an OBS stream into a
   `playback_url`) requires a provider like Mux Live, Cloudflare Stream, or
   Agora — Cloudinary doesn't support live ingest. Sign up with one, and set
   `playback_url` / `status = 'live'` on the stream row when their webhook
   fires.
2. **AI moderation/translation quality.** Wired to Google Cloud Translation
   and the Perspective API as you specified. Both need API keys from the
   Google Cloud console (free tier is generous for a new project).

Everything else — auth, upload, playback, comments/replies, likes, saves,
subscriptions, watch history, notifications, search/filters, trending,
shorts, playlists, creator analytics, and admin moderation — works end to
end against your Supabase project.

## 1. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) → New project.
2. In **SQL Editor**, paste the contents of `supabase/schema.sql` and run it.
   This creates every table, RLS policy, and trigger (auto-profile creation,
   subscriber counts, notifications, etc).
3. In **Authentication → Providers**, enable **Email** and **Google**.
   - For Google: create OAuth credentials in the
     [Google Cloud Console](https://console.cloud.google.com/apis/credentials),
     add `https://<your-project-ref>.supabase.co/auth/v1/callback` as an
     authorized redirect URI, then paste the client ID/secret into Supabase's
     Google provider settings.
4. Copy your **Project URL**, **anon key**, and **service role key** from
   Settings → API.

## 2. Create your Cloudinary account

1. Sign up at [cloudinary.com](https://cloudinary.com) (free tier works for
   testing).
2. From the dashboard, copy your **Cloud name**, **API key**, and **API
   secret**.

## 3. Enable Google Translate + Perspective API

1. In the [Google Cloud Console](https://console.cloud.google.com), enable
   **Cloud Translation API** and create an API key restricted to it →
   `GOOGLE_TRANSLATE_API_KEY`.
2. Get a Perspective API key at
   [developers.perspectiveapi.com](https://developers.perspectiveapi.com/s/docs-get-started)
   → `PERSPECTIVE_API_KEY`.

## 4. Configure environment variables

Copy `.env.example` to `.env.local` and fill in every value from steps 1–3.

## 5. Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## 6. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Or connect the GitHub repo at [vercel.com/new](https://vercel.com/new). Either
way:

1. Set every variable from `.env.example` in the Vercel project's
   **Settings → Environment Variables** (Production + Preview).
2. Set `NEXT_PUBLIC_SITE_URL` to your real deployed URL (e.g.
   `https://viewport.vercel.app`) — this feeds SEO metadata and the sitemap.
3. Update your Supabase Auth **Site URL** and **Redirect URLs** (Auth →
   URL Configuration) to include your Vercel domain plus `/callback`, or
   Google/email sign-in will redirect to the wrong place after deploy.
4. Deploy. Vercel builds with `next build` automatically — no extra config
   needed beyond `vercel.json`, which is already included.

## Project structure

```
src/
  app/            Routes (App Router) — pages + API route handlers
  components/     UI components, grouped by domain
  lib/            Supabase clients, Cloudinary, translation, moderation, utils
  types/          Shared TypeScript types mirroring the DB schema
supabase/
  schema.sql      Full schema, RLS policies, and triggers — run once
```

## Making yourself an admin

The admin dashboard at `/admin` is gated on `profiles.is_admin`. After
signing up, promote your account from the Supabase SQL editor:

```sql
update public.profiles set is_admin = true where handle = 'your_handle';
```

## Notes on scaling further

- Search currently uses `ilike` pattern matching. For real full-text ranking
  at scale, add a `tsvector` column to `videos` and switch the search query
  in `src/app/search/page.tsx` to `websearch_to_tsquery`.
- Video transcoding/adaptive bitrate is handled by Cloudinary automatically
  for files under its plan limits; for very large libraries consider
  Cloudinary's dedicated video plan or a provider like Mux for HLS.
