# GamePath — External Site & Portal Architecture

**Status:** M0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2)  
**Initial Sport:** Volleyball (architecture designed for multi-sport extensibility)  
**Brand Note:** *GamePath* is a working name, not final trademark clearance.  
**Related Docs:** [Publication Protocol](./PUBLICATION-PROTOCOL.md) · [Access Control](./ACCESS-CONTROL.md) · [Privacy & Data Flow](./PRIVACY-DATA-FLOW.md) · [External Site Test Plan](./EXTERNAL-SITE-TEST-PLAN.md) · [Milestone Checklists](./MILESTONE-CHECKLISTS.md) · [Annotation Taxonomy](./ANNOTATION-TAXONOMY.md) · [Remote Tagger Workflow](./REMOTE-TAGGER-WORKFLOW.md) · [Media Authorization](./MEDIA-AUTHORIZATION.md) · [Dataset Lineage](./DATASET-LINEAGE.md) · [Model Training & Release](./MODEL-TRAINING-AND-RELEASE.md) · [Annotation Test Plan](./ANNOTATION-TEST-PLAN.md)

---

## 1. Objective & Product Positioning

GamePath pairs a **local-first, offline-capable live scoring and private AI engine** with a new **public-facing marketing website**, **authenticated sports intelligence portal**, and **launch-critical external video annotation & model-training portal** (Revision 2, §16).

GamePath is not merely a stat-taking app or Hudl clone. Its differentiator is **actionable, evidence-backed interpretation** of play, personnel combinations, rotations, and (phased) spatial positioning and video. Traditional statistics remain familiar and accessible as supporting evidence rather than the sole decision mechanism.

**Non-negotiable architectural invariant:** The local engine remains authoritative for live match capture and private AI. A completely disconnected local installation must remain 100% functional without any hosted dependency. External publication and external annotation are strictly opt-in capabilities (default **OFF**).

---

## 2. Current Repository Baseline (M0 Discovery Fact Check)

As verified in the M0 Discovery Audit against `mexiwaiianese/gamepath`:

| Layer | Current Implementation (Verified) | Notes / Drift |
|---|---|---|
| **Branch state** | `origin/master` (`6381992`) deploys GitHub Pages and holds 17 Dec 2026 coach-report & scoring commits; `origin/admin-video-portal` (`1af61dd`) holds 14 commits (tagger roster #10, login/Linux training fix #11, PR checks #12, Next 16.4.6 #13, Python env fix #14). Draft PR #15 (`89cf5bc`) reconciles both cleanly without merging. | Must reconcile before monorepo extraction to avoid three-way divergence. |
| **Web framework** | Single Next.js app (React 19.2.8, TypeScript 5, Tailwind 4). Next `16.3.3` on `master`, `16.4.6` on `admin-video-portal`. | `next.config.ts` uses `output: 'export'` for builds/Pages; `*.dev.tsx` / `*.dev.ts` page extensions load only in `next dev`. |
| **Public static export** | Produces only `/`, `/camera`, `/report`, and `404`. | Admin routes (`/admin/*`, `/api/admin/*`) are excluded from builds and GitHub Pages. |
| **Persistence** | **Browser `localStorage`** (`app/page.tsx` single state key; `lib/device.ts` `gamepath-device-v1`) + **`.gamepath/*.json`** files on host (`live-matches.json`, `stat-accuracy.json`, `shared-matches/`, `video-assets.json`, `tagger-roster.json`, `hotspot.json`) with atomic temp-file + rename writes. | **No PostgreSQL, SQLite, IndexedDB, or ORM exists today.** Existing `docs/ARCHITECTURE.md` describes PostgreSQL as a plan, not current reality. |
| **LAN Live Server** | `scripts/live-server.ts` on port `3850` (auto-spawned in `next dev`), bound `0.0.0.0` for LAN devices; legacy `scripts/share-server.cjs` on `3031`. Per-match 32-byte hex LAN share token checked with `timingSafeEqual`. | Must **never** be exposed to the public internet or reused as hosted auth. |
| **Python Video CLI** | `services/video/gamepath_video/`: `registry.py`, `contract.py`, `profile.py`, `probe.py`, `anchors.py`, `rallies.py`, `court.py`, `players.py`, `touches.py`, `angles.py`, `train.py`, `contact_model.py`, local `*_marker.py` on `127.0.0.1:8765`. | Local-only statistical contact model prototype; no GPU or PyTorch dependency yet. |
| **Coach Report** | `components/shared-match-report.tsx` on `master` (298 lines): sticky score, sortable set-filtered stats with pinned `#`/name columns, collapsible sections, rally history with search & multi-select filters. | Gap vs §9: player + action filter currently matches at rally level rather than same-event level; derived assists need explicit history-filter support. |

---

## 3. Target Monorepo & Incremental Migration Strategy

Preserve current local workflows and existing match histories by migrating **incrementally** inside `mexiwaiianese/gamepath` rather than rewriting.

### 3.1 Proposed Repository Layout

```text
gamepath/
├── apps/
│   ├── local/                 # Existing local-first Next.js app (output: 'export', *.dev.* admin, port 3850 LAN live server)
│   └── hosted/                # New server-rendered Next.js app (public site, authenticated portal, /app/training, HTTPS API)
├── packages/
│   ├── domain/                # Sport-extensible core types: Match, Set, Rally, Event, Lineup, Rotation, AthleteRef, Consent
│   ├── analytics/             # Deterministic stat engine & intelligence (extracted from lib/volleyball.ts, lib/rally-engine.ts, lib/stat-merge.ts)
│   ├── report-ui/             # Shared responsive coach report components (extracted from components/shared-match-report.tsx)
│   ├── validation/            # Zod / schema validators for local-to-hosted sync payloads, API inputs, and annotation schemas
│   └── protocol/              # Outbox event envelope, sync cursor, revision/tombstone & publication preview helpers
├── services/
│   └── video/                 # Existing Python CLI & future private CV training service (local/dedicated private compute only)
└── docs/                      # Architecture, protocol, security, privacy, annotation, and test specifications
```

### 3.2 Incremental Extraction Rules
1. **Zero-regression local boundary:** Extract `packages/domain`, `packages/analytics`, and `packages/report-ui` behind existing `@/lib/...` and `@/components/...` import re-exports first so `apps/local` behavior, `localStorage` keys, and `.gamepath/*.json` formats remain 100% intact.
2. **Strict module isolation:** `apps/hosted` MUST NEVER import local-only modules (`lib/admin-video-server.ts`, `scripts/live-server.ts`, local JSON file stores, or `yt-dlp` helpers). Enforce via ESLint `no-restricted-imports` and TypeScript project references.
3. **Separate secrets & runtimes:** Local secrets (`GAMEPATH_ADMIN_PASSWORD`, LAN tokens) never enter `apps/hosted`. Hosted secrets (database URL, auth signing keys, object storage credentials, pairing HMAC secrets) never enter `apps/local` builds or GitHub Pages.
4. **GitHub Pages decision (Owner Gate):** Decide before M1 whether GitHub Pages continues serving the static local scorer demo while `apps/hosted` serves the production marketing site + portal on a custom domain, or whether Pages is retired after `apps/hosted` launches.

### 3.3 Multi-Sport Extensibility
Volleyball is the initial sport, but core schemas carry an explicit `sport` discriminator (`sport: "volleyball"`) and sport-specific rules live in pluggable modules (`packages/domain/sports/volleyball`, `packages/analytics/sports/volleyball`). Shared concepts — organizations, teams, seasons, matches, periods/sets, rallies/possessions, events, lineups, athlete references, consent grants, publication policies, media assets, and annotation tasks — are sport-agnostic at the platform layer.

---

## 4. Candidate Infrastructure & Provider Comparison (Unapproved Options)

> **Owner Approval Gate:** No cloud provider, region, database, object store, or paid tier is approved yet. **Vercel, Supabase, and Cloudflare R2 are candidate options only.** Do not provision paid services or transfer real data until Nathan explicitly approves provider, region, budget, retention, and DPA terms.

| Component | Candidate A (Recommended Baseline) | Candidate B (Self-Managed Cloud) | Candidate C (All-in-One AWS/GCP) | Key Evaluation Criteria |
|---|---|---|---|---|
| **Hosted Web & API (`apps/hosted`)** | **Vercel** (Next.js App Router, preview deployments, WAF/rate limits) | **Cloud Run / Fly.io** (containerized Next.js) | **AWS Amplify / ECS Fargate** | Cold starts, Next.js compatibility, spend alerts, private preview isolation |
| **Hosted PostgreSQL & Auth** | **Supabase** (isolated Postgres + RLS + Auth + MFA) | **Neon Postgres + Clerk / Auth.js** | **AWS RDS Postgres + Cognito** | Row-level security, MFA for privileged roles, point-in-time recovery, US region pinning |
| **Private Video Object Storage (§16)** | **Cloudflare R2** (S3-compatible, **$0 egress**, private buckets, presigned URLs) | **AWS S3 + CloudFront Signed URLs** | **GCS + Signed URLs** | Egress cost for video playback by offsite taggers (critical cost driver), lifecycle deletion, SSE encryption |
| **CV Model Training Compute (§16.7)** | **Local host (`N8_DellOpti`) at $0** for P0–P2 baseline; optional dedicated private GPU later | **Dedicated private cloud GPU (on-demand, zero third-party training retention)** | **AWS SageMaker / GCP Vertex (private VPC)** | Zero athlete data sent to third-party hosted AI APIs; reproducible runs; cost control |

### Region, Cost, Retention & Migration Notes (Pre-Provisioning)
- **Region:** Pin all hosted compute, database, backups, and object storage to a single approved US region (e.g., `us-west-2` or `us-east-1`) to simplify school/state data-residency discussions.
- **Estimated Baseline Cost (Planning Range Only):**
  - *M1–M3 Pilot (synthetic / 1–3 pilot schools):* ~$0–$50/month for hosted web + Postgres (free/starter tiers with spend caps) + R2 storage (~$0.015/GB-month, $0 egress). Detailed §16 video/annotation/compute cost scenarios are in [Model Training & Release](./MODEL-TRAINING-AND-RELEASE.md#7-planning-cost-estimates).
- **Retention & Backups:** Configurable org-level retention schedules; automated encrypted backups with documented restore drills (M5) and backup-aware deletion/revocation propagation.
- **Migration Strategy:** Keep all hosted database schemas in versioned, reversible SQL migrations inside the repo (no vendor-only console edits). Use standard S3 APIs for object storage and standard Postgres/SQL so switching providers requires only connection/auth adapter changes.

---

## 5. Public Website Route Architecture (§4)

All 14 public routes live in `apps/hosted` under a `(public)` route group with responsive layouts (320–1440 px), keyboard navigation, semantic HTML, OpenGraph/SEO metadata, and a public-only `sitemap.xml` + `robots.txt` (explicitly disallowing `/app/*` and `/api/*`).

| Route | Purpose & Content Guardrails |
|---|---|
| `/` | Homepage: *Understand what happened → Why it matters → What to consider next*. Contrasts box-score totals vs. contextual interpretation using **fictional** volleyball examples (side-out, rotation, lineup combinations). Clearly labels **Available**, **Pilot**, and **Planned** capabilities. |
| `/product` | Platform overview: local-first live capture, secure coach observer, deterministic intelligence, and phased roadmap. No unvalidated accuracy or automated-video claims. |
| `/sports/volleyball` | Volleyball-specific workflows: rotations, side-out, serve/receive, lineup combinations, rally evidence. |
| `/how-it-works` | Local-first architecture diagram, offline resilience, opt-in publication boundary, and privacy controls. |
| `/privacy-security` | Plain-language explanation of local defaults, no hosted AI on athlete data, consent/revocation, and minor-data protections. |
| `/for-coaches` | Live mobile-first coach report, rotation/lineup insights, evidence-linked rallies. |
| `/for-schools` | Governance, org-level controls, audit logs, local-first compliance posture (no certification claims). |
| `/for-athletes` | Longitudinal development vision (clearly marked **Planned / Phased**; no public minor profiles). |
| `/contact` | Minimal-field contact form (name, email, org, message) with consent notice, spam protection (e.g., Turnstile), delivery handling, and clear error states. |
| `/request-demo` | Demo / pilot inquiry form (pricing remains request-demo only until commercial model is approved). |
| `/login` & `/signup` | Hosted portal authentication (invitation-gated signup during pilot; MFA enrollment for privileged roles). |
| `/legal/privacy` & `/legal/terms` | Draft privacy policy and terms of service (marked draft until legal review and owner approval). |

---

## 6. Authenticated Portal & Navigation (§5 & §16.2)

All `/app/*` routes emit `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store`, and enforce server-side session + role + tenant authorization on every request.

| Route | Role Access | Capabilities |
|---|---|---|
| `/app` | All authenticated roles | Role-specific dashboard, org switcher, recent matches, alerts/sync status. |
| `/app/org/[id]` | Org Admin (Platform Admin audited) | Org settings, teams, seasons, invitations, role permissions, publication controls, consent records, audit log. |
| `/app/teams/[id]` | Org Admin, Coach, Statistician, Observer (scoped) | Roster, schedule, match results, season analytics, development trends. |
| `/app/matches/[id]` | Scoped Org/Team roles | Live scoreboard, insights (M4), traditional player/team stats, lineup/rotation analysis, searchable rally history, evidence references. |
| `/app/athletes/[id]` | Org-approved roles (initial); Athlete/Guardian (phased) | Authorized longitudinal athlete profile, metrics, development history, evidence. |
| `/app/settings` | Authenticated user | Account profile, MFA, paired devices, privacy, notification preferences. |
| `/app/training` | Annotation roles (§16.2) | Entry hub for external annotation workspace (P1): `/tasks`, `/tasks/[id]`, `/review`, `/admin`, `/datasets`, `/models`. |
| *Future gated modules* | Disabled / Feature-flagged | Video library, athlete portability, recruiting & talent discovery. Never expose empty screens as finished features. |

---

## 7. Hosted Data Model Overview (§8 & §16.6)

All hosted tables use UUID primary keys, tenant-scoped foreign keys (`org_id`), strict unique constraints, `created_at`/`updated_at` timestamps, and PostgreSQL Row-Level Security (RLS) as defense-in-depth behind server-side authorization.

### 7.1 Core Platform & Match Tables (§8)
- **Identity & Tenancy:** `organizations`, `users`, `memberships` (role + scope), `invitations` (token hash, expiry, revoked_at), `audit_logs` (append-only).
- **Sports Structure:** `teams` (`sport`, `org_id`), `seasons`, `athlete_references` (org-scoped, **no automatic cross-org linking**, no birth dates unless explicitly justified), `athlete_team_memberships`, `guardian_links`, `consent_records` (purpose, grantor, expiry, revoked_at).
- **Local Pairing & Publication:** `installations` (paired local machine, scoped credential hash, revoked_at), `publication_policies` (org/team/match mode, default `OFF`), `sync_cursors`.
- **Match & Analytics Projections:** `matches` (`record_kind`: official_match | practice | camp | trainer_observation), `sets`, `rally_revisions` (versioned committed rallies + tombstones), `event_projections` (authorized fields only), `lineup_rotation_snapshots`, `metric_definitions`, `metric_snapshots`, `recommendation_evidence_records`.

### 7.2 External Annotation & Model Training Tables (§16.6)
- **Media & Consent:** `media_assets`, `camera_streams`, `sync_anchors`, `clip_manifests`, `media_authorization_grants` (separate flags for `annotation`, `org_training`, `shared_commercial_training`).
- **Workflow & QA:** `annotation_task_templates`, `annotation_assignments` (lease, state machine), `annotation_revisions` (immutable revisions + provenance), `review_decisions`, `tagger_qualifications`.
- **Datasets & Models:** `dataset_versions`, `dataset_items`, `training_runs`, `evaluation_results`, `model_releases`.

---

## 8. Live Coach Experience (MVP — §9) & Intelligence Roadmap (§10)

### 8.1 Live Coach Report (M3)
Shared component in `packages/report-ui` derived from `master`'s `components/shared-match-report.tsx`:
- **Viewport:** Mobile-first 320–430 CSS px; both scores visible; sticky compact score, set, serving team, freshness/stale indicator, and match state; zero document-level horizontal overflow.
- **Stats Table:** Only the sortable table scrolls horizontally; pinned jersey `#` and player name columns with measured consistent widths; collapsible team & player stats; match/set filters; documented formulas for `K, TA, AE, HIT%, AST, DIG, SA, ACE, SE, REC, RE, BS, BA, BE`.
- **Rally History:** Independently collapsible at bottom, newest first, search (score/rally/player/action), set filter, multi-select player and action filters. **Filter semantics fix:** when both player and action are selected, match **that player performing that action on the same event** by default, with an optional toggle for broader rally-level matching. Include derived assists (`deriveAssistEventIds`) in action filtering, and preserve active filters across live refreshes.

### 8.2 Phased Intelligence Roadmap (§10)
- **P1 (M4):** Deterministic side-out rate (replacing the current `0` placeholder in `lib/volleyball.ts`), point-win rates by rotation, serve/receive context, lineup combinations, error patterns, and recent trends. Every insight displays denominator, sample size, baseline, confidence methodology, rationale, and clickable supporting rally IDs; low-sample recommendations are suppressed.
- **P2:** Athlete development trends, observable momentum (not motivation), role/position fit, matchup analysis, restricted workload/readiness abstraction (never medical diagnosis).
- **P0/P1–P4 Video & CV (§16):** External annotation workspace (M3A/P1), spatial/multi-camera & private training baseline (P2), active learning & model registry (P3), validated local real-time inference with mandatory manual fallback (P4).
- **P4 Recruiting/Portability:** Program-specific fit (never universal ranking), gated behind explicit athlete/guardian portability and consent workflows.

---

## 9. Operational Security Baseline (§13)

- TLS/HTTPS everywhere; `HttpOnly`, `Secure`, `SameSite=Lax` session cookies; CSRF protection on state-changing routes; strict Content-Security-Policy (CSP).
- Input schema validation on every API route; rate limiting on auth, demo forms, pairing, and sync endpoints; dependency scanning in CI.
- Zero third-party analytics/trackers on authenticated (`/app/*`) pages; operational telemetry strictly scrubbed of athlete PII and event payloads.
- Separate `preview`, `staging`, and `production` environments; reversible SQL migrations; private responses never cached publicly; spend alerts configured prior to any paid provisioning.
