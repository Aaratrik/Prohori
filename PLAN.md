# PROHORI (প্রহরী) — Web App Plan

Same concept: a bilingual (বাংলা / English) public-safety platform for Bangladesh.
New delivery: **one Next.js web app**, installable on phones (PWA), replacing the Android app,
the Java engine and the loose HTML pages.

## Stack

| Part | Choice |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript |
| Language switching | Next.js built-in: `/bn/...` and `/en/...` routes, JSON dictionaries (`src/dictionaries/`) |
| Styling | Legacy `prohori.css` as `src/app/globals.css` (split into components later) |
| Icons / fonts | Font Awesome 6 (npm, self-hosted) · Inter + Noto Sans Bengali via `next/font` (self-hosted) |
| Map | react-leaflet + OpenStreetMap tiles |
| Offline / install | Serwist (Phase 2) |
| Backend | Supabase: auth, Postgres, row-level security, storage (Phase 3) |
| Hosting | Vercel (Phase 4) |

## What was kept and what was dropped

- **Kept and carried over:** all datasets (`src/data/prohori-data.json`), all 140 translations,
  the stylesheet, the page structure and content of the legacy single-page site.
- **Archived in `_archive/` (reference only, delete later):**
  - `android/` — both Kotlin modules, Gradle files, `prohori.java`
  - `legacy-spa/` — the old single-page site (`index.html`, `css/`, `js/`), used as the source for porting
  - `legacy-pages/` — the older Phase-1 pages (`login.html`, `profile.html`, `contacts.html`, …)

---

## Phase 1 — Move to Next.js

### 1a. Foundation + Home + Emergency ✅ done
- [x] git repository, snapshot of the original project
- [x] Next.js + TypeScript project, legacy files archived
- [x] Data, translations and Java domain rules ported (`src/lib/types.ts`, `src/lib/domain.ts`)
  - service categories, incident status lifecycle (with allowed moves), alert severities, SOS message builder
- [x] Layout: official top bar (999, high contrast, large text, বাংলা/English), header, mobile menu, bottom nav, footer
- [x] Home: hero, national helplines, alerts, safety guides
- [x] Emergency Center with tap-to-call cards
- [x] 404 for unknown addresses
- [x] Fixes over the legacy site: phone layout overflow, unreadable outline buttons and language toggle,
      accessibility settings now remembered

### 1b. Remaining sections — done
- [x] **SOS flow**: 5-second cancel countdown, location only when the user taps "Attach my location", editable message, copy / WhatsApp / SMS to trusted contacts, Call 999, siren
- [x] **Map** (react-leaflet, OpenStreetMap tiles; the legacy CARTO tiles now need an API key) and **Find Services** (category, division, district, search; "Show on map" opens the map on that place)
- [x] Alerts page with severity filter; Safety Guides list and step-by-step guide pages
- [x] Preparedness Planner (ticks saved, progress, print), Blood Directory, Missing Persons, About & Sources
- [x] Incident reporting: report form, "Your reports" with status, public list shows only moderator-approved reports
- [x] Preview sign-in (email only, no password, kept in this browser), Personal Dashboard (trusted contacts, SOS history, export / delete my data), Admin panel (stats, moderation in lifecycle order, publish / remove alerts, services table, activity log)
- [x] High-contrast theme fixed; faint grey and badge colours darkened so every page passes WCAG AA contrast in both modes
- Note: until Phase 3, all personal data (account, contacts, reports, checklist) lives only in the user's browser (`src/lib/store.ts`), and the admin check is browser-side only.

## Phase 2 — Installable + offline (PWA)
- [ ] Web app manifest + প্রহরী icons ("Add to Home Screen")
- [ ] Serwist service worker: offline cache for app shell, helplines, guides, data
- [ ] Offline banner; queue reports made offline and send them when back online

## Phase 3 — Real backend (Supabase)
- [ ] Sign-up / login (email and phone OTP); roles: Citizen, Moderator, Admin
- [ ] Tables: reports, alerts, trusted contacts, missing persons, blood donors, audit log
- [ ] Row-level security: unverified reports visible only to their author and moderators
- [ ] Admin moderation using the status lifecycle in `src/lib/domain.ts`
- [ ] Alerts entered by admins with real issue/expiry times; hide expired alerts
- [ ] Optional: push notifications for alerts in the user's district

## Phase 4 — Launch
- [ ] Deploy to Vercel (HTTPS is required for GPS and PWA)
- [ ] Re-verify every helpline number and source in the dataset against official sites
- [ ] Accessibility + Bangla text check on a low-end Android phone
- [ ] Keep the disclaimer everywhere: PROHORI is an aid, **always call 999 in an emergency**

## Notes
- The sample alerts in the dataset are dated October 2026, so they are already past their expiry dates.
  They still show for now; real alerts come from the backend in Phase 3.
- Run locally: `npm install`, then `npm run dev` and open http://localhost:3000
