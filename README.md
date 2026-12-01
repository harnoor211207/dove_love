# DOVE — "The Day We Met" keepsake studio

Hackathon PS 10: a digital keepsake card celebrating the day two people met.

Create a memory (two names, date, place, two first impressions, one quote) → pick one of four templates
(Editorial, Polaroid, Film, Minimal) → watch the live preview → **download a PNG**, or **save & share** a public
page at `/memory/:id` with a QR code and an envelope-style first-impression reveal.

## Run it

```sh
npm install      # installs qrcode (new) plus everything else
npm run dev
npm test
```

## Routes

| Route | What it is |
| --- | --- |
| `/` | Landing page |
| `/create` | Memory editor with live preview (`?template=film` preselects a design) |
| `/memory/:id` | Public memory page: card, envelope reveal, QR code, PNG download |
| `/templates`, `/experience`, `/about` | Supporting pages |

## Saving memories (optional)

The app works with **no backend**: when nothing is configured, the memory is packed into the share link
(`/memory/s_…`), so the link and QR code still open the right page on any device.

For short ids (`/memory/k3x9q2m7ab`) connect Supabase:

1. In Supabase → SQL editor, run:

   ```sql
   create table if not exists public.memories (
     id         text primary key,
     data       jsonb not null,
     created_at timestamptz not null default now()
   );
   alter table public.memories enable row level security;
   -- No public policies needed: the server uses the service role key, which bypasses RLS.
   ```

2. Set these **server-side** environment variables (Vercel → Project → Settings → Environment Variables, and a local `.env`):

   | Variable | Value |
   | --- | --- |
   | `SUPABASE_URL` | `https://YOUR-PROJECT.supabase.co` |
   | `SUPABASE_SERVICE_ROLE_KEY` | the project's service role key (never prefix with `VITE_`) |

   See `.env.example`. Keys are only read inside server functions (`src/lib/memory-api.ts`) and never reach the browser.

## Code map

- `src/lib/memory.ts` — types, templates, validation, self-contained share ids (pure, unit-tested)
- `src/lib/memory-api.ts` — server functions: save / fetch via Supabase REST, graceful fallback
- `src/lib/export-png.ts` — 1080×1350 card export with fonts inlined (exports at 2× → 2160×2700)
- `src/components/dove/keepsake.tsx` — the four card templates (fixed canvas, CSS-scaled for display)
- `src/components/dove/creator.tsx` — the editor; `reveal.tsx` — envelopes; `share-panel.tsx` — QR + copy link
- `src/dove.css` — the whole visual system; brand name/tagline live in `studio-shell.tsx` (`BRAND`)
