# GamePath — External Site & Portal Test Plan

**Status:** M0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §9, §11, §12, §13)  
**Related Docs:** [External Site Architecture](./EXTERNAL-SITE-ARCHITECTURE.md) · [Publication Protocol](./PUBLICATION-PROTOCOL.md) · [Access Control](./ACCESS-CONTROL.md) · [Annotation Test Plan](./ANNOTATION-TEST-PLAN.md) · [Milestone Checklists](./MILESTONE-CHECKLISTS.md)

---

## 1. Testing Principles & Reporting Rules

1. **Report exact commands and actual outcomes:** Never claim unrun tests passed. Every PR and milestone gate records the exact command, environment (Node/Python versions, browser), pass/fail counts, and any known failures.
2. **Synthetic-only data before launch approval:** All fixtures, screenshots, automated E2E tests, and preview deployments must use **fictional** rosters (e.g., "North Valley High", "Maya Chen") and synthetic matches. Zero real student/minor data or real footage.
3. **Preserve local-first regression baseline:** Every milestone must keep existing local scoring, LAN live server, and Python video tests passing.

---

## 2. M0 Regression Baseline Preservation

Baseline commands established in M0 Discovery Audit (on reconciled branch / Draft PR #15):
- `npm test` — TypeScript/unit tests via `tsx` (77/77 on `admin-video-portal` `1af61dd`; 68/68 on `master` `6381992`).
- `npm run test:video` / `python3 -m unittest discover -s services/video/tests -t services/video` — Python video suite (98/98 on `admin-video-portal`; master requires reconciliation of #11/#14 Linux Python fixes).
- `npx tsc --noEmit -p tsconfig.json` & `npx tsc --noEmit -p tsconfig.build.json` — 0 errors.
- `npm run build` & `GITHUB_ACTIONS=true npm run build` — verifies static export emits only `/`, `/camera`, `/report`, `404` with zero admin routes or secrets.

### Core Local Volleyball Behavioral Checklist (§11 M0 / §12)
Must be verified by automated unit tests and manual local walkthrough:
- [ ] **Offline scoring:** Disable network / shut down hosted service → local match scoring, undo, set transition, and local persistence continue with zero score loss.
- [ ] **Ace & serve error:** Ace awards point and retains server; service error awards point to opponent and triggers side-out.
- [ ] **Clockwise side-out rotation:** Side-out rotates players clockwise regardless of court/net orientation setting.
- [ ] **Blocked attack recovery:** Blocked attack that stays in play continues the rally without fabricating a `DIG`.
- [ ] **Substitutions & libero:** Substitutions and libero replacements track correctly across rotations and sets.
- [ ] **Challenges & corrections:** Post-rally corrections and referee challenge reversals replay deterministically without corrupting scores or stat totals.
- [ ] **Master vs. secondary scorer:** Main scorer commits immediately to official scoreboard; secondary stat book cannot silently overwrite official scoreboard (`lib/live-store.ts` / `lib/stat-merge.ts`).

---

## 3. Identity, Access Control & Multi-Tenant Negative Tests (M2)

Automated integration tests (run against isolated test DB with RLS enabled):
- [ ] **Cross-tenant denial:** Org A user requesting Org B's `/app/org/[id]`, `/app/teams/[id]`, `/app/matches/[id]`, `/app/athletes/[id]`, or corresponding `/api/v1/*` returns `403`/`404` with zero Org B data in body or error message.
- [ ] **Direct URL/UUID guessing:** Unauthenticated or unauthorized user guessing valid UUIDs receives `401`/`403`/`404`; no existence oracle.
- [ ] **Role boundaries:**
  - `observer` attempting `POST`/`PUT`/`PATCH`/`DELETE` on match/team/org endpoints → `403`.
  - `statistician` publishing to an unassigned match → `403`.
  - `coach` accessing org admin settings or unassigned team → `403`.
  - `recruiter` role disabled across all routes in MVP.
- [ ] **Invitation & session lifecycle:** Expired invitation, revoked invitation, unverified email, missing MFA on privileged role (`platform_admin`, `org_admin`, `annotation_admin`, `reviewer`, `model_admin`), and revoked session all fail closed.
- [ ] **Support access audit:** Time-limited `support_access_grant` expires automatically and writes visible entries to org `audit_logs`.

---

## 4. Publication Modes, Re-Identification & Outbox Tests (M3)

- [ ] **Publication OFF network capture:** With mode `OFF`, run a full 25-point set on local scorer while monitoring outbound network traffic → **0 bytes** sent to hosted API.
- [ ] **Mode payload assertions:**
  - `SCOREBOARD_ONLY`: response & wire payload contain zero player names, jersey numbers, athlete IDs, or rally events.
  - `APPROVED_AGGREGATE_STATS`: zero player names, **zero jersey numbers**, zero sparse re-identifying cells.
  - `APPROVED_IDENTIFIED_STATS_AND_RALLIES`: unapproved athletes are redacted/excluded; zero medical/availability fields, local file paths, or LAN share tokens in wire payload, API response, logs, caches, or HTML.
- [ ] **Outbox reliability & ordering:**
  - Duplicate `eventId`/`idempotencyKey` → `duplicate_ignored`, no double-counted stats.
  - Out-of-order delivery (older `matchRevision` arriving after newer) → rejected/ignored as stale, newer score preserved.
  - Correction (`RALLY_CORRECTED`) and undo (`RALLY_TOMBSTONE`) propagate cleanly to hosted observers.
  - Provisional rallies are not published unless explicitly enabled and flagged `provisional: true`.
  - Disconnect local internet mid-set, score 10 rallies, reconnect → outbox drains/reconciles cleanly; local scoring never blocked.
- [ ] **Revocation:** Calling `POST /api/v1/publications/{id}/revoke` immediately returns `401`/`403` on next sync batch, halts local outbox, and removes hosted observer access.
- [ ] **Sync latency & concurrency:** 2+ simultaneous hosted observers polling the same live match on separate devices; measure end-to-end commit-to-hosted latency (proposed target **< 3s p95** on healthy network — report actual measured p50/p95, never promise unmeasured SLA). Verify `Stale / Disconnected` indicator appears when local sync pauses.

---

## 5. Coach Report UI, Responsive & Accessibility Matrix (M1 / M3)

### 5.1 Responsive Viewport Matrix
Test every public page (M1) and hosted coach match report (M3) at:
- **Viewports (CSS px):** `320`, `360`, `390`, `430`, `768`, `1440` (portrait & landscape on mobile sizes).
- **Browsers:** Chromium/Android Chrome, WebKit/iOS Safari (where available), Desktop Chrome/Firefox.
- **Hard assertions:**
  - `document.documentElement.scrollWidth <= document.documentElement.clientWidth` (zero document-level horizontal overflow).
  - At 320–430 px: both home and away scores, set number, serving team, and freshness badge are visible in sticky header.
  - Only the sortable stats table scrolls horizontally; jersey `#` and player name columns remain pinned with consistent measured widths.

### 5.2 Coach Report Filter Semantics (§9)
- [ ] Team stats, player stats, and rally history sections collapse/expand independently.
- [ ] Rally history renders newest first at page bottom.
- [ ] **Same-event player + action filter:** Selecting Player #12 and Action `Kill` matches only rallies where **Player #12** recorded a `Kill` on the **same event** (not rallies where #12 passed and #7 killed).
- [ ] Optional rally-level matching toggle works independently when enabled.
- [ ] Derived assists (`deriveAssistEventIds`) appear when filtering by `Assist`.
- [ ] Active search text, set filter, and multi-select player/action filters **persist intact across live refresh ticks**.

### 5.3 Accessibility, SEO & Security Headers
- [ ] Keyboard-only navigation (Tab, Shift+Tab, Enter, Space, Escape) across public nav, demo form, portal nav, collapsible sections, and table sort headers; visible focus rings; WCAG 2.1 AA contrast.
- [ ] Public routes: valid semantic landmarks, unique `<title>` / `<meta description>`, `sitemap.xml` lists **public pages only**.
- [ ] Private routes (`/app/*`, `/api/*`): `X-Robots-Tag: noindex, nofollow`, `Cache-Control: private, no-store`, zero third-party trackers.
- [ ] Contact/demo form: validates minimal fields, enforces consent checkbox, blocks spam/missing challenge, handles delivery errors gracefully without losing user input.

---

## 6. Deterministic Intelligence Verification (M4)

- [ ] Build 3+ hand-calculated fictional match fixtures with known side-out %, point-win by rotation, lineup +/-, and error patterns; assert engine output matches hand calculations to exact rounding precision.
- [ ] Verify every recommendation includes sample size, denominator, baseline, confidence methodology, rationale, and valid clickable rally IDs.
- [ ] Verify low-sample insights (below configured minimum rally threshold) are suppressed rather than surfaced as spurious advice.

---

## 7. Operational Readiness & Pilot Drills (M5)

- [ ] **Backup & restore drill:** Take encrypted Postgres backup, restore into isolated staging DB, verify schema/data integrity and re-application of deletion tombstones.
- [ ] **Security & dependency scan:** `npm audit` / SCA clean of unaccepted critical/high advisories; CSP, CSRF, Secure/HttpOnly cookies, rate limiting, and log redaction verified.
- [ ] **Incident response & rollback:** Rehearse credential compromise revocation, bad release rollback, and school data export/deletion request end-to-end on synthetic tenant.
