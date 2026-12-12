# PROHORI (প্রহরী)

Bangladesh public-safety web app: emergency helplines, safety map, disaster alerts, safety guides
and preparedness tools, in বাংলা and English.

> PROHORI is an informational aid. In a life-threatening emergency, **call 999**.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 (redirects to `/bn`; English is at `/en`).

Other commands: `npm run build` (production build), `npm run lint`, `npm run icons` (remake app icons).

To try the installable, offline version, use a production build (the offline service worker is off in `npm run dev`):

```
npm run build
npx next start -p 3001
```

## Project layout

```
src/
  app/[lang]/          pages (Home, Emergency Center, placeholder sections)
  app/globals.css      stylesheet carried over from the legacy site
  components/          header, top bar, menus, footer, cards
  data/                verified datasets (helplines, facilities, alerts, guides, …)
  dictionaries/        bn.json, en.json translations
  lib/                 types, core rules (domain.ts), data helpers, navigation
  proxy.ts             sends visitors to /bn or /en
_archive/              old Android app, Java engine and plain-JS site (reference only)
```

See [PLAN.md](PLAN.md) for the roadmap.
