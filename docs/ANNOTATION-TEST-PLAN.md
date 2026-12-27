# GamePath — External Annotation & Model Training Test Plan

**Status:** M0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §16.8, §16.9)  
**Related Docs:** [Annotation Taxonomy](./ANNOTATION-TAXONOMY.md) · [Remote Tagger Workflow](./REMOTE-TAGGER-WORKFLOW.md) · [Media Authorization](./MEDIA-AUTHORIZATION.md) · [Dataset Lineage](./DATASET-LINEAGE.md) · [Model Training & Release](./MODEL-TRAINING-AND-RELEASE.md)

---

## 1. Pre-Approval Gate & Test Data Rule

- **Synthetic-only gate:** All P0 and P1 automated tests, UI screenshots, staging demos, and preview deployments **must** use synthetic or explicitly public-domain/authorized test video clips and fictional pseudonymous IDs. **Zero real minor footage** may be uploaded or displayed in previews before **GATE-09** (org + guardian authorization, vendor agreements, retention terms, and legal review).
- **Offline local regression:** Every P0–P4 change must keep local offline scoring (`npm test`) and Python video tests (`npm run test:video`) passing 100%.

---

## 2. Phase-by-Phase Acceptance Gates (§16.8)

| Phase | Gate Summary |
|---|---|
| **P0** | Canonical taxonomy schemas, consent/purpose model, stable video/rally IDs, proxy-to-source sync contract, stat-engine mapping verified; local scoring regression passes 100%. |
| **P1 (Launch-Critical)** | Private media ingestion, remote tagger accounts, assignment queue with leases, temporal tagging editor, local-log pre-tagging, blind overlap review, qualification, and approved-only JSONL/CSV export. **Mandatory Live Demo:** Two offsite taggers independently tag the same synthetic/authorized clip from separate sessions with **zero LAN access**, and a reviewer resolves a deliberate disagreement. |
| **P2** | Spatial bounding-box/court/multi-camera tools, immutable versioned datasets with grouped match splits, private training baseline on `services/video`, and held-out unseen-match evaluation report. |
| **P3** | Active learning prioritization, model-assisted pre-tagging with blind random checks, signed model registry, and controlled local update + one-click rollback. |
| **P4** | Validated local real-time inference & tactical interpretation with verified automatic/manual fallback when offline or resource-constrained. |

---

## 3. Security, Privacy & Authorization Negative Tests (P1)

- [ ] **Unauthorized clip access:** Remote tagger requesting playback URL or metadata for an unassigned `clip_id` → `403 Forbidden`.
- [ ] **Cross-tenant isolation:** Org A admin or tagger attempting to read Org B's media assets, grants, tasks, or datasets → `403`/`404`.
- [ ] **Expired signed playback URL:** Replaying a presigned video URL after its 15-minute TTL → `403` from object storage.
- [ ] **Revoked authorization grant:** Revoking `media_authorization_grants` immediately:
  - Blocks new signed URL minting (`403`).
  - Transitions all active/queued tasks for that clip to `revoked`.
  - Excludes the clip's annotations from subsequent dataset exports.
- [ ] **Deactivated tagger (`deactivation_date <= today`):** Terminates active session, releases active leases back to `queued`, and blocks login.
- [ ] **PII isolation:** Inspect every tagger-facing API response and HTML payload → zero real school names, real athlete names, rosters, medical fields, or LAN share tokens.
- [ ] **MFA enforcement:** Privileged annotation accounts (`annotation_admin`, `reviewer`, `model_admin`) without enrolled MFA cannot access `/app/training/admin`, `/review`, `/datasets`, or `/models`.

---

## 4. Workflow, Concurrency & Resilience Tests (P1)

- [ ] **Lease expiry & admin reassignment:** Claim task as Tagger A, advance clock past lease TTL (or admin force-release) → task returns to `queued`; Tagger B claims it; Tagger A's stale save/submit returns `409 Conflict` without overwriting Tagger B.
- [ ] **Autosave & offline reconnect:** Disconnect tagger browser mid-clip, add 5 contact marks, reconnect → buffered edits flush cleanly to server with zero lost marks.
- [ ] **Concurrent submissions:** Simulate simultaneous `POST .../submit` requests with same `expected_revision` → exactly one succeeds, second receives `409 Conflict`.
- [ ] **Revision history immutability:** Verify every draft, submission, return, and reviewer adjudication is preserved as an immutable revision with author, timestamp, and reason.
- [ ] **Blind dual-tagging isolation:** Before both Tagger A and Tagger B submit on an overlap clip, verify neither API response exposes the other tagger's marks or identity.
- [ ] **Two-offsite-taggers + reviewer disagreement demo (E2E):**
  1. Tagger A labels a contact `dig / playable`; Tagger B labels the same contact `recovery / kept_alive`.
  2. System detects semantic disagreement and routes to `/app/training/review`.
  3. Reviewer inspects side-by-side timeline, adjudicates canonical label `recovery / kept_alive` with reason, and approves.
  4. Approved revision appears in dataset export; rejected/superseded raw marks do not.

---

## 5. Timing Accuracy, Dataset Integrity & Leakage Tests (P1–P2)

- [ ] **Frame & proxy-to-source accuracy:** Tag synthetic video with burned-in frame numbers/timestamps on a transcoded proxy; verify exported `media_ms` and `source_frame_index` match source video frames within **±0 frames** (exact deterministic mapping) after offset/FPS conversion.
- [ ] **Unapproved label exclusion:** Seed database with `draft`, `submitted`, `review_required`, `returned`, `rejected`, `revoked`, and `approved` revisions → run dataset exporter → assert **100% of exported items are `approved`** and **0 unapproved/revoked items** appear.
- [ ] **Consent-scope filtering:** Export with `trainingPurpose = shared_commercial_training` → assert clips with only `org_specific_training = true` are strictly excluded.
- [ ] **Zero split leakage (P2):** Run grouped split builder across multi-camera matches → assert intersection of `match_id` across `train ∩ val`, `train ∩ test`, and `val ∩ test` is **empty**, and all camera angles of the same match appear in the exact same split.
- [ ] **Manifest hash verification:** Recompute SHA-256 of exported JSONL/CSV/splits files and assert exact match with `manifest.json`.

---

## 6. Usability, Accessibility & Local Fallback Tests (P1–P4)

- [ ] **Desktop keyboard precision (P1):** Complete an entire rally annotation task using **keyboard only** (`Space`, `,`/`.`, `[`/`]`, action hotkeys, `U`/`O`, `Ctrl+Z`, Tab/Enter submit) without touching a mouse.
- [ ] **Tablet / responsive checks (P1):** Verify `/app/training/tasks` queue and `/app/training/review` layout remain usable on tablet viewports (768–1024 px) with no clipped controls.
- [ ] **Model rollback & manual fallback (P3–P4):** Deploy a deliberately degraded synthetic test model to a local test instance → trigger rollback → verify previous signed model restores cleanly; disable inference engine mid-match → verify manual scoring continues seamlessly offline.
