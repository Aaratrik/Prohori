# PROHORI (প্রহরী)

Bangladesh public-safety web app: emergency helplines, safety map, disaster alerts, safety guides,
incident reports and preparedness tools, in বাংলা and English.

> PROHORI is an informational aid. In a life-threatening emergency, **call 999**.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 (redirects to `/bn`; English is at `/en`).

Without Supabase keys the site runs in **preview mode**: sign-in needs no password and all data stays in
your browser. To use the real backend, follow "Connect Supabase" below.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | production build |
| `npm run lint` | code checks |
| `npm run test:db` | tests the database rules (no Supabase project needed) |
| `npm run icons` | remakes the logo files and app icons from `public/brand/logo-original.jpg` |

To try the installable, offline version, use a production build (the offline service worker is off in `npm run dev`):

```
npm run build
npx next start -p 3001
```

## Connect Supabase (Phase 3 backend)

1. **Create a project** at [supabase.com](https://supabase.com) (free plan). Region: Singapore is closest to Bangladesh.
2. **Create the database:** in the project, open **SQL Editor**, paste the whole of
   `supabase/migrations/20261212000000_init.sql`, and press **Run**. This makes the tables, the access rules,
   the private photo storage and live alert updates.
3. **Send a code instead of a link:** open **Authentication → Emails → Templates → Magic Link** and put the code
   in the message, for example:

   ```html
   <h2>প্রহরী / PROHORI</h2>
   <p>Your sign-in code / আপনার সাইন-ইন কোড: <strong>{{ .Token }}</strong></p>
   <p>If you did not ask for this, ignore this email.</p>
   ```
4. **Add the keys:** copy `.env.example` to `.env.local`, and fill in the values from **Project Settings → API**
   (or the **Connect** button):
   - `NEXT_PUBLIC_SUPABASE_URL`: the project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the **publishable** key (older projects call it the "anon public" key)

   Never put the **secret** / **service_role** key in this file or anywhere in the website. `.env.local` is not
   uploaded to GitHub.
5. **Restart** `npm run dev`. The sign-in page now emails a 6-digit code.
6. **Make yourself administrator:** sign in once on the site, then run this in the SQL Editor (with your email):

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

   Sign out and in again. After that you can give others the Moderator or Administrator role from
   **Administration → People and roles**.

Notes:
- Supabase's built-in email service sends only a few emails an hour. That is fine for testing; for launch, set
  up your own email sender under **Authentication → Emails → SMTP Settings** (Phase 4).
- Who can see and change what is decided by the database rules in the migration file, not by the website.
  `npm run test:db` checks those rules for guests, citizens, moderators and administrators.

## Project layout

```
src/
  app/[lang]/          pages (one folder per section)
  app/globals.css      stylesheet
  components/          header, top bar, menus, footer, cards, section components
  data/                verified datasets (helplines, facilities, guides, …)
  dictionaries/        bn.json, en.json translations
  lib/                 types, core rules (domain.ts), data helpers, app data (store.ts), Supabase connection
  proxy.ts             sends visitors to /bn or /en
public/brand/          logo files (original and the versions used on the site)
supabase/migrations/   database tables and access rules
supabase/tests/        tests for the access rules
scripts/               offline service worker, logo and icon builders
_archive/              old Android app, Java engine and plain-JS site (reference only)
```

See [PLAN.md](PLAN.md) for the roadmap.
