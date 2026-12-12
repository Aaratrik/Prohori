# PROHORI (প্রহরী) — Web App Plan

The concept stays the same: a bilingual (বাংলা / English) public-safety platform for Bangladesh.
Only the delivery changes: **one web app** that runs in any browser and can be installed on a phone
like an app (PWA), instead of an Android app + Java engine + loose HTML pages.

---

## 1. What we KEEP (the base of the web app)

The most complete version of PROHORI already exists as a single-page web app:

| Keep | What it is |
|---|---|
| `Untitled-1.ini` → **rename to `index.html`** | The real homepage / SPA shell (76 KB). All views live here. |
| `css/prohori.css` | Main stylesheet (1,576 lines). |
| `js/app.js` | SPA navigation, search, accessibility (high contrast, large text), toasts. |
| `js/data.js` | Divisions, districts, helplines, service points, guides. |
| `js/i18n.js` | Bangla/English switching, Bangla digits. |
| `js/db.js` | Data layer (currently `localStorage`) – contacts, reports, alerts, checklist, audit log. |
| `js/map.js` | Leaflet map of Bangladesh with service markers and filters. |
| `js/sos.js` | SOS: 5-second cancel countdown, GPS capture, siren, SMS/WhatsApp/copy message. |
| `js/admin.js` | Admin panel: moderation queue, alert publishing, metrics, audit log. |

Views already in the SPA (all kept):
Home · Emergency Center · Map · Find Services · Alerts · Safety Guides · Incident Reports ·
Family Preparedness Planner · Missing Persons · Blood Bank · Personal Dashboard · Admin · About.

## 2. What we OMIT (delete or archive)

| Omit | Why |
|---|---|
| `app/` (Kotlin/Compose Android app) | Replaced by the web app. Its screens (Login, Register, Home, Alerts, Emergency, Report, SOS) already exist as web views, except Login/Register (see §3). |
| `prohori/` (second Android module, `.idea`, res, `Prohori.java` copy) | Duplicate Android module. |
| `build.gradle.kts`, `settings.gradle.kts`, `gradle.properties`, `gradle/`, `.gradle/` | Android/Gradle build only. |
| `prohori.java` | Java "core engine". Its rules (service categories, incident status lifecycle, alert severity, alert expiry) move into JS (`js/db.js`), then the file goes. |
| Top-level `app.js`, `auth.js`, `contacts.js`, `style.css`, `login.html`, `profile.html`, `contacts.html` | Older "Phase 1–2" pages superseded by the SPA. Reuse the login form markup from `login.html` when building the login view, then delete. |
| Empty `index.html` | Replaced by the renamed `Untitled-1.ini`. |
| `.vscode/launch.json` (Android/Java launch) | Replace with a simple static-server config. |

Suggestion: move everything omitted into an `_archive/` folder first, delete later once the web app is confirmed working.

## 3. What we have to DO

### Phase 1 — Clean up & make it run (no new features)
1. `git init` and a first commit so nothing is lost.
2. Rename `Untitled-1.ini` → `index.html`; move omitted files to `_archive/`.
3. **Fix the Leaflet `<script>` integrity hash** — the current value
   (`sha256-20nQCchB9co0qIj8ZUr3C+E8E4994e/945148974=`) is invalid, so the browser will refuse to load
   Leaflet and the map will not work. Use the official hash or drop the attribute.
4. Port the Java domain rules into JS:
   - Incident lifecycle: `DRAFT → SUBMITTED → UNDER_REVIEW → VERIFIED_PUBLISHED | REJECTED → RESOLVED`
   - Alert severity levels and auto-expiry of alerts past `expiresAt`
   - Service categories (Police, Fire & Rescue, Medical, Disaster Mgmt, Child Helpline, Women & Child, Blood Bank, Govt Info)
5. Add a **Login / Register view** inside the SPA (there is `PROHORI_DB.login()` but no screen),
   and hide Dashboard/Admin until signed in (Admin only for admin role).
6. Run it on a local static server, click through every view in both languages, fix broken bits.

### Phase 2 — Make it a real installable web app (PWA)
Important for a safety app: it must work on a weak or no network during a disaster.
1. `manifest.webmanifest` (name, প্রহরী icon, theme colour) → "Add to Home Screen".
2. Service worker: cache the app shell, `data.js`, helplines and guides for **offline use**.
3. Mobile polish: bottom nav, big tap targets, `tel:` links on every helpline (999, 16163, 109 …).
4. Self-host the fonts/icons (Google Fonts, Font Awesome) or cache them, so offline still looks right.

### Phase 3 — Real backend (replace `localStorage`)
Right now accounts, reports and alerts live only in one browser – nobody else sees them and anyone can be "admin".
1. Pick a backend (recommended: **Supabase** or **Firebase** – auth + database + hosting with no server to run).
2. Real sign-up/login (email or phone OTP); roles: Citizen, Moderator, Admin.
3. Move reports, alerts, contacts, missing-person posts, blood donors, audit log to the database,
   keeping `js/db.js` as the single place that talks to it.
4. Moderation: citizen reports stay private until a moderator verifies them.
5. Optional later: push notifications for new disaster alerts in the user's district.

### Phase 4 — Launch
1. Host it (Netlify / Vercel / Firebase Hosting / Supabase + any static host) with HTTPS (required for GPS and PWA).
2. Verify every helpline number and source link in `data.js` against official sources.
3. Accessibility and Bangla text check on a real low-end Android phone.
4. Keep the disclaimer: PROHORI is an aid, **always call 999 in an emergency**.

---

## Suggested final folder layout
```
Prohori/
├── index.html
├── manifest.webmanifest
├── sw.js
├── css/prohori.css
├── js/  app.js  data.js  db.js  i18n.js  map.js  sos.js  admin.js  auth.js(new view logic)
├── assets/icons/
└── _archive/   (old Android, Java, Phase-1 pages – delete when done)
```
