# GamePath — Privacy & Data Flow Specification

**Status:** M0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §2, §7, §8, §12, §13, §16.1, §16.3)  
**Related Docs:** [External Site Architecture](./EXTERNAL-SITE-ARCHITECTURE.md) · [Publication Protocol](./PUBLICATION-PROTOCOL.md) · [Access Control](./ACCESS-CONTROL.md) · [Media Authorization](./MEDIA-AUTHORIZATION.md)

---

## 1. Non-Negotiable Privacy Boundary

1. **Local-first default:** The local GamePath installation remains authoritative for live match capture and private AI. **No raw video, athlete records, medical details, or other identifiable information leaves the local network by default.**
2. **Opt-in only:** External live reporting and external video annotation are strictly opt-in capabilities, never a silent reversal of the local-first default. Default external publication is **OFF**.
3. **Never expose local infrastructure:** Local ports (`3850` live server, `3031` legacy share server, `8765` Python marker), Ollama, local JSON/DB stores, and per-match LAN share tokens (`makeShareToken`) must **never** be exposed to the public internet or transmitted to hosted services.
4. **No hosted third-party AI on athlete data:** Athlete records, rally logs, and private video must never be sent to hosted third-party AI APIs. Local AI (e.g., Ollama) remains local; CV model training runs locally or on explicitly approved dedicated private compute with zero third-party retention.
5. **Full offline resilience:** A disconnected local installation must remain 100% functional for live scoring, LAN coach reports, and local video tagging.
6. **Separate authorization scopes:** Authorization for (a) **live report publication**, (b) **external video annotation**, (c) **organization-specific model training**, and (d) **shared commercial model training** must each be separately recorded. None implies any other.

---

## 2. Data Classification Matrix

| Data Class | Examples | Local Storage (Current) | Allowed in Hosted Portal? | Allowed in External Annotation? | Special Safeguards |
|---|---|---|---|---|---|
| **Public Marketing / Synthetic** | Fictional rosters ("Maya Chen", "North Valley High"), synthetic demo clips | Repo fixtures | Yes (public & preview) | Yes (P0/P1 synthetic testing) | Zero real athlete/minor data in fixtures or previews. |
| **Scoreboard Only** | Set number, home/away score, serving side, match status | `localStorage`, `.gamepath/live-matches.json` | Only if mode >= `SCOREBOARD_ONLY` | No | Zero roster, jersey, or player identifiers. |
| **Aggregate Team Stats** | Team K, TA, AE, HIT%, rotation totals | Derived from local match | Only if mode >= `APPROVED_AGGREGATE_STATS` | No | Re-identification check (no jersey numbers or sparse identifying buckets). |
| **Identified Player Stats & Rallies** | Player name, jersey #, rally events, lineups | `localStorage`, `.gamepath/live-matches.json` | Only if mode == `APPROVED_IDENTIFIED_STATS_AND_RALLIES` + consent | **Pseudonymized only** (never real names) | Requires org + applicable athlete/guardian consent; org-scoped only. |
| **Authorized Training Clips** | Scoped match/rally video clips (`contains_minors` tracked) | Local `videos/`, `.gamepath/video-assets.json` | Never in MVP public/coach portal | Only with explicit **Annotation Grant** | Private encrypted object storage, short-lived signed URLs, metadata/audio stripped where feasible. |
| **Raw Local Video Library** | Unapproved full local videos, raw local paths | Local `videos/` | **NEVER** | **NEVER** | Remains on local machine only. |
| **Medical / Health / Birth Dates** | Injury diagnosis, medical notes, DOB | Not collected (and do not add) | **NEVER** | **NEVER** | Availability is a restricted workload/readiness abstraction only, never medical diagnosis. |
| **Local Secrets & LAN Tokens** | `GAMEPATH_ADMIN_PASSWORD`, LAN `?token=`, local DB/JSON dumps | Host env / `.gamepath/` | **NEVER** | **NEVER** | Strict separation of local vs. hosted secrets. |

---

## 3. Opt-In Data Flow Architecture

```mermaid
flowchart LR
  subgraph Local["Local Gym / Host Machine (Authoritative, Offline-Capable)"]
    Scorer["Local Scorer UI (localStorage)"]
    LiveSrv["LAN Live Server (:3850, LAN-only)"]
    Ollama["Local AI / Ollama (Private)"]
    LocalVid["Local Video Library & Registry (.gamepath/video-assets.json)"]
    Outbox["Durable Outbox & Mode Redactor (Default: OFF)"]
    Uploader["Authorized Clip Uploader (Explicit Preview + Consent)"]
  end

  subgraph Hosted["Hosted Platform (Opt-In, Tenant-Isolated, HTTPS Only)"]
    SyncAPI["Hosted Sync API (/api/v1/sync/batches)"]
    HostedDB["Isolated Hosted PostgreSQL (RLS + Audit Logs)"]
    CoachPortal["Authenticated Coach Portal (/app/matches/[id])"]
    MediaStore["Private Encrypted Object Store (No Public Buckets)"]
    TagPortal["External Annotation Portal (/app/training/*)"]
  end

  subgraph Compute["Private Training Compute (Local N8_DellOpti or Approved Private GPU)"]
    Trainer["Private Python CV Trainer (services/video)"]
  end

  Scorer <--> LiveSrv
  Scorer -. "Private LAN" .-> Ollama
  LiveSrv -->|"Opt-in Mode >= SCOREBOARD_ONLY"| Outbox
  Outbox -->|"Outbound HTTPS + Scoped Token"| SyncAPI
  SyncAPI --> HostedDB
  HostedDB -->|"Server AuthZ + Read-Only"| CoachPortal

  LocalVid -->|"Explicit Annotation Grant + Metadata Strip"| Uploader
  Uploader -->|"Resumable Outbound HTTPS"| MediaStore
  MediaStore -->|"Short-Lived Signed URL (Task-Scoped)"| TagPortal
  TagPortal -->|"Approved Labels Only (Pseudonymous)"| HostedDB
  HostedDB -->|"Approved Dataset Export (Consent-Filtered)"| Trainer
```

---

## 4. Separation of Consent & Authorization Scopes

Every external transfer is gated by explicit, auditable consent records in `consent_records` / `media_authorization_grants`:

| Scope Key | Governs | Implied by Another Scope? | Default |
|---|---|---|---|
| `live_scoreboard_publish` | Scoreboard-only live sync | No | `false` |
| `live_aggregate_publish` | Aggregate team stats sync | No | `false` |
| `live_identified_publish` | Identified player stats & rally sync | No | `false` |
| `external_annotation` | Transferring scoped clips to private workspace for offsite tagging | **No** (never implied by live publish) | `false` |
| `org_specific_training` | Using approved labels/clips to train models for the owning org only | **No** | `false` |
| `shared_commercial_training` | Using approved labels/clips in shared GamePath commercial models | **No** (requires explicit separate opt-in + owner/legal policy) | `false` |

---

## 5. Revocation, Deletion & Retention Workflows

1. **Immediate access cutoff:** Revoking a publication policy, consent record, or media authorization immediately:
   - Invalidates active publication delivery (`403` on sync, local outbox halts).
   - Blocks hosted read access to revoked athlete/match/clip records.
   - Cancels active/queued annotation assignments and stops issuance of new signed playback URLs.
2. **Deletion & retention propagation:**
   - Soft-delete/tombstone immediately in active tables, followed by scheduled hard-deletion of active records and private object-storage clips per the approved retention schedule (e.g., within 30 days of revocation).
   - **Backups:** Apply retention/expiration limits to encrypted database backups so deleted records age out on a documented schedule, and re-apply deletion tombstones during any backup restore drill.
   - **Dataset & model impact:** Revoked media/labels are immediately excluded from all future dataset versions; any existing dataset or trained model referencing revoked items is flagged for impact review and retraining as required ([Dataset Lineage](./DATASET-LINEAGE.md)).
3. **Honest recall disclosure:** All consent, publication, and revocation notices must explicitly state that:
   - Previously downloaded copies (e.g., coach screenshots/exports) cannot necessarily be recalled.
   - Learned statistical weights in already-trained models cannot be guaranteed to be removed without retraining on a clean dataset version.

---

## 6. Current Repository Privacy Risks Identified in M0 Audit (Remediation Required)

| Audit Finding | Current Location | Risk | Required Remediation |
|---|---|---|---|
| **YouTube download via `yt-dlp`** | `lib/admin-video-server.ts` (`downloadYouTube()`) | YouTube Terms of Service prohibit unauthorized downloading; must never be extended to hosted ingestion. | Keep strictly isolated from `apps/hosted`; obtain Nathan/legal decision on keeping, restricting, or removing locally. |
| **Token-bearing URLs in live server logs** | `scripts/live-server.ts` | Logs request URLs containing `?token=` to local console; reflects any `Origin` in CORS. | Acceptable on LAN only; **strictly prohibited** in `apps/hosted`. Hosted APIs must pass credentials in `Authorization` headers (never query strings), enforce strict CORS allowlists, and redact tokens/PII from all logs. |
| **Empty `docs/USER-MANUAL.md` & stale `docs/ARCHITECTURE.md`** | `docs/` | `ARCHITECTURE.md` claims PostgreSQL; `USER-MANUAL.md` is 0 bytes. | Update as part of M0/M1 milestone deliverables so documentation never misstates privacy/storage behavior. |

---

## 7. Regulatory & School Compliance Posture

- GamePath targets K–12 schools, clubs, and youth programs where **FERPA**, **COPPA**, and state student-privacy laws may apply.
- **No false compliance claims:** Public pages and docs must describe concrete technical and administrative safeguards without claiming third-party compliance certification unless formally audited and approved.
- Before any pilot with real student/minor data or real footage, complete legal review, school Data Processing Agreements (DPAs), guardian consent templates, and retention schedules.
