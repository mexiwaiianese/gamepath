# GamePath — Milestone Checklists & Owner Approval Register

**Status:** M0 Planning Document (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §11, §14, §15, §16.8, §16.9)  
**Related Docs:** [External Site Architecture](./EXTERNAL-SITE-ARCHITECTURE.md) · [External Site Test Plan](./EXTERNAL-SITE-TEST-PLAN.md) · [Annotation Test Plan](./ANNOTATION-TEST-PLAN.md)

---

## 1. Consolidated Owner Approval Decision Register (§15 & §16.9)

**Rule:** Do not provision paid cloud infrastructure, spend money, merge into `master`, deploy publicly, or transfer real school/minor data or footage until the corresponding owner gate below is explicitly approved by Nathan.

| ID | Decision / Gate | Required Before | Current Status |
|---|---|---|---|
| **GATE-01** | Reconcile `master` (`6381992`) + `admin-video-portal` (`1af61dd`) — Draft PR #15 (`89cf5bc`) merge approval & Pages deployment decision | M1 / Monorepo extraction | Pending (PR #15 in draft) |
| **GATE-02** | Final product name, domain, and public brand treatment (*GamePath* is working name only) | M1 Public Launch | Pending |
| **GATE-03** | Hosting, PostgreSQL, Auth, and Object Storage providers, US region, budget cap, and spend alerts (Vercel/Supabase/R2 are candidates only) | M2 / M3A Hosted Provisioning | Pending |
| **GATE-04** | Commercial pricing model (request-demo only until approved) | M1 Public Launch | Pending |
| **GATE-05** | School onboarding policy, DPA, consent templates, and retention/deletion schedule (including backup expiration) | M5 Real Pilot | Pending |
| **GATE-06** | Allowed external publication categories for initial pilot (scoreboard / aggregate / identified) | M3 / M5 Real Pilot | Pending |
| **GATE-07** | Whether athletes and guardians receive accounts in the first pilot (recommended: org/coach/admin first) | M2 / M5 | Pending |
| **GATE-08** | Remote tagger staffing, compensation model/rates, and payment provider | M3A Paid Offsite Tagging | Pending |
| **GATE-09** | Footage-sharing agreements, org + athlete/guardian authorization forms, vendor agreements, and legal review | Any real external footage transfer | Pending |
| **GATE-10** | Shared commercial model-training rights policy (separate from annotation & org-specific training) | P2+ Shared Commercial Training | Pending |
| **GATE-11** | Model release policy, evaluation thresholds, and local distribution cadence | P3 Model Release | Pending |
| **GATE-12** | Local YouTube `yt-dlp` downloader (`lib/admin-video-server.ts`): keep local-only, restrict, or remove | M3A / Legal Review | Pending |
| **GATE-13** | Public launch date & initial pilot school selection | M5 Launch | Pending |

---

## 2. Milestone Checklists

### M0 — Discovery, Regression Baseline & Design Docs *(Current Milestone)*
- **Entry Criteria:** Read Revision 2 spec in full; inspect `mexiwaiianese/gamepath`.
- **Deliverables:**
  - [x] Full M0 Discovery Audit (`M0-Discovery-Audit.md`) documenting actual persistence (`localStorage` + `.gamepath/*.json`), branch divergence, test/build/lint/audit baselines, and privacy risks.
  - [x] Draft PR #15 reconciling `master` + `admin-video-portal` (kept in draft pending owner OK).
  - [x] §14 M0 design docs (`EXTERNAL-SITE-ARCHITECTURE.md`, `PUBLICATION-PROTOCOL.md`, `ACCESS-CONTROL.md`, `PRIVACY-DATA-FLOW.md`, `EXTERNAL-SITE-TEST-PLAN.md`, `MILESTONE-CHECKLISTS.md`).
  - [x] §16.9 launch-critical annotation & training docs (`ANNOTATION-TAXONOMY.md`, `REMOTE-TAGGER-WORKFLOW.md`, `MEDIA-AUTHORIZATION.md`, `DATASET-LINEAGE.md`, `MODEL-TRAINING-AND-RELEASE.md`, `ANNOTATION-TEST-PLAN.md`, including cost estimates).
  - [ ] Local interactive regression walkthrough of volleyball rules (ace/serve error, clockwise side-out, blocked recovery, subs/libero, challenges, secondary scorer) recorded in test notes.
  - [ ] Update stale `docs/ARCHITECTURE.md` and populate empty `docs/USER-MANUAL.md`.
- **Exit Gate:** Owner review of M0 docs PR and **GATE-01** decision on Draft PR #15.

### M1 — Public Website (Synthetic Data, Preview Only)
- **Entry Criteria:** M0 complete; monorepo workspace scaffolded without breaking `apps/local`.
- **Deliverables:**
  - [ ] All 14 public routes (`/`, `/product`, `/sports/volleyball`, `/how-it-works`, `/privacy-security`, `/for-coaches`, `/for-schools`, `/for-athletes`, `/contact`, `/request-demo`, `/login`, `/signup`, `/legal/privacy`, `/legal/terms`).
  - [ ] Fictional volleyball examples & screenshots; clear **Available / Pilot / Planned** badges.
  - [ ] Contact & demo-request forms with minimal fields, consent notice, spam protection, and error handling.
  - [ ] Public-only `sitemap.xml`, `robots.txt`, SEO metadata, WCAG AA keyboard accessibility, 320–1440 px responsive checks.
  - [ ] Update README, user manual, changelog, and known issues.
- **Exit Gate:** Preview verified with synthetic data only; **GATE-02**, **GATE-04**, and legal review required before public launch.

### M2 — Hosted Identity & Organization Shell
- **Entry Criteria:** **GATE-03** (provider/region/budget) approved for hosted staging/dev; M0 access-control spec approved.
- **Deliverables:**
  - [ ] Reversible SQL migrations for orgs, users, memberships, teams, seasons, athlete refs, invitations, consent records, audit logs, and RLS policies.
  - [ ] Authenticated portal shell (`/app`, `/app/org/[id]`, `/app/teams/[id]`, `/app/settings`).
  - [ ] Invitation-only onboarding with expiry/revocation, email verification, session timeouts, and mandatory MFA for privileged roles.
  - [ ] Automated negative authorization & cross-tenant isolation test suite passing 100%.
  - [ ] Update README, org-admin manual, in-app setup tutorial, changelog.
- **Exit Gate:** All M2 security tests pass on synthetic tenants; zero real data transferred.

### M3 — Secure External Live Observer
- **Entry Criteria:** M2 complete; `packages/report-ui` and `packages/protocol` extracted cleanly.
- **Deliverables:**
  - [ ] Device pairing (`POST /api/v1/devices/pair`), scoped revocable credentials, rotation, and revoke/unpair.
  - [ ] Durable local outbox (`.gamepath/publication-outbox.json`), publication mode selector (default `OFF`), and exact pre-publish preview UI.
  - [ ] Scoreboard-only, approved aggregate (re-id checked), and approved identified player/rally sync modes with idempotent upserts, revision guards, tombstones, and offline reconciliation.
  - [ ] Hosted read-only `/app/matches/[id]` report with fixed §9 same-event player+action filtering, derived assists in history, persistent filters on refresh, freshness indicator, and 320–1440 px responsive verification.
  - [ ] Multi-observer concurrency, disconnect/reconnect, correction, and revocation E2E tests passing.
  - [ ] Update README, scorer & coach manuals, in-app publication tutorial, changelog.
- **Exit Gate:** Local offline regression passes 100%; publication-OFF network capture = 0 bytes; hosted p95 sync latency measured and documented.

### M3A — External Video Annotation Pilot (P0/P1, Parallel with M3 — Launch-Critical)
- **Entry Criteria:** **GATE-03** approved for private object storage & hosted DB; P0 taxonomy & consent schemas finalized.
- **Deliverables:**
  - [ ] **P0:** Canonical taxonomy JSON/TS schemas, consent/purpose model, stable video/rally IDs, proxy-to-source sync contract, and stat-engine mapping verified against local scoring regression.
  - [ ] **P1:** Outbound resumable clip uploader with preview/consent/checksums/metadata strip; private encrypted bucket + short-lived signed playback URLs.
  - [ ] Remote tagger accounts (bridging `tagger-roster.ts` deactivation logic), task-scoped authz, pseudonymous IDs.
  - [ ] Assignment queue with leases/expiry, states (`queued`…`revoked`), pre-tagging import from local rally logs as proposed labels.
  - [ ] Keyboard-first desktop/tablet temporal tagging editor (`/app/training/tasks/[id]`) with frame stepping, slow motion, undo, autosave/resume, uncertain/occluded labels.
  - [ ] Blind duplicate labeling, gold-standard checks, reviewer disagreement queue (`/app/training/review`), qualification tutorials/tests, and approved-only JSONL/CSV dataset export (`/app/training/datasets`).
  - [ ] Tagger & reviewer manuals, in-app tutorials, and starter qualification examples.
  - [ ] **Demo Gate:** Two independent offsite taggers + one reviewer resolving a disagreement on synthetic/authorized footage with **zero LAN access**.
- **Exit Gate:** All P0/P1 tests in [Annotation Test Plan](./ANNOTATION-TEST-PLAN.md) pass; **GATE-08** & **GATE-09** required before any real footage or paid tagging.

### M4 — Actionable Intelligence
- **Entry Criteria:** M3 complete; shared deterministic analytics package live.
- **Deliverables:**
  - [ ] Deterministic side-out % (replacing `0` placeholder in `lib/volleyball.ts`), rotation point-win rates, serve/receive context, lineup combination summaries, error patterns, and trends.
  - [ ] Evidence-linked recommendations with sample size, denominator, baseline, confidence methodology, rationale, clickable rally IDs, and low-sample suppression.
  - [ ] Validation against hand-calculated fictional match fixtures and coach review.
  - [ ] Update coach manual, in-app insights guide, changelog.
- **Exit Gate:** Exact match against hand-calculated fixtures; zero unvalidated marketing claims.

### M5 — Controlled Pilot & Launch Readiness
- **Entry Criteria:** M1–M4 and M3A complete; **GATE-05**, **GATE-06**, **GATE-09**, and **GATE-13** approved.
- **Deliverables:**
  - [ ] Security review, dependency scan, backup/restore drill, retention/export/deletion verification, monitoring & spend alerts.
  - [ ] Approved school pilot onboarding with signed consent & DPA records.
  - [ ] Support runbooks, incident response playbook, and final documentation check.
- **Exit Gate:** Explicit owner sign-off to enable real external publication and launch. (P2 spatial/training, P3 active learning/registry, P4 real-time inference & recruiting remain phased/gated.)
