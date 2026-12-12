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
| Map | react-leaflet (Phase 1b) |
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
- [x] "Coming soon" pages for the other sections, 404 for unknown addresses
- [x] Fixes over the legacy site: phone layout overflow, unreadable outline buttons and language toggle,
      accessibility settings now remembered

### 1b. Remaining sections (next)
- [ ] **SOS flow** — 5-second cancel countdown, GPS with consent, SMS / WhatsApp / copy message, siren (`legacy-spa/js/sos.js`)
- [ ] **Map** + Find Services — react-leaflet, filters, division picker, "locate me" (`legacy-spa/js/map.js`)
- [ ] Alerts page, Safety Guides page with full step-by-step guide view
- [ ] Preparedness Planner (checklist), Blood Directory, Missing Persons, About
- [ ] Incident reporting form (stored locally until Phase 3)
- [ ] Login / Register screen, Personal Dashboard (trusted contacts), Admin panel (`legacy-spa/js/db.js`, `admin.js`)
- [ ] Fix legacy high-contrast theme readability (light text on light boxes)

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
