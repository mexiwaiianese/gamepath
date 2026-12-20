# GamePath — Local-to-Hosted Publication Protocol

**Status:** M0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §2, §7, §8, §12)  
**Related Docs:** [External Site Architecture](./EXTERNAL-SITE-ARCHITECTURE.md) · [Access Control](./ACCESS-CONTROL.md) · [Privacy & Data Flow](./PRIVACY-DATA-FLOW.md) · [External Site Test Plan](./EXTERNAL-SITE-TEST-PLAN.md)

---

## 1. Core Principles

1. **Outbound-only HTTPS:** A local GamePath installation initiates all connections outbound over HTTPS to the hosted API. **Never** open inbound firewall ports, expose port `3850` (`scripts/live-server.ts`), expose port `3031` (`scripts/share-server.cjs`), expose Ollama, or transmit LAN share tokens (`makeShareToken`) to the internet.
2. **Default OFF:** Every organization, team, and match defaults to publication mode `OFF`. When `OFF`, the local installation sends **zero** outbound match network traffic.
3. **Never block local scoring:** Live scoring writes immediately to local storage / local live server and appends to a durable local outbox. Cloud latency, errors, or total internet outage must never delay or interrupt scoring.
4. **Master scorer authority:** Consistent with `lib/live-store.ts` and `lib/stat-merge.ts`, the local master scorer owns the official match. Secondary stat books remain separate until locally reconciled; hosted observers are strictly read-only in MVP.
5. **Preview before publish:** Before enabling publication on a match or changing its mode upward, the local UI displays an exact human-readable and field-level preview of what will leave the local machine.

---

## 2. Device Pairing & Scoped Credentials

### 2.1 One-Time Pairing Flow (`POST /api/v1/devices/pair`)
1. An authorized **Organization Admin** (or authorized **Statistician** with pairing permission) generates a short-lived, single-use pairing code in the hosted portal (`/app/org/[id]`), valid for **10 minutes** and scoped to a specific `org_id` and optional `team_ids[]`.
2. On the local machine, the operator enters the pairing code and a human-readable installation label (e.g., `Gym-A Scorer Laptop`).
3. The local app calls `POST /api/v1/devices/pair` over HTTPS:

```json
{
  "pairingCode": "GP-7K9M-4P2X",
  "installationName": "Gym-A Scorer Laptop",
  "localInstallationId": "inst_01J...",
  "appVersion": "0.2.0",
  "protocolVersion": "1.0"
}
```

4. The hosted API validates the code (single-use, unexpired, unused), registers the `installations` row, and returns a **scoped, revocable installation credential** (opaque high-entropy bearer token stored hashed with SHA-256 on the server; stored locally in `.gamepath/hosted-credentials.json` with `0600` permissions, never in browser `localStorage` or Git):

```json
{
  "installationId": "inst_01J...",
  "orgId": "org_01J...",
  "allowedTeamIds": ["team_01J..."],
  "accessToken": "gp_inst_...",
  "tokenId": "tok_01J...",
  "expiresAt": "2027-01-19T00:00:00Z",
  "scopes": ["publish:matches", "rotate:credential"]
}
```

### 2.2 Credential Rotation, Unpair & Revocation
- **Rotation:** Local installation can call `POST /api/v1/devices/rotate` before expiry to obtain a fresh token with a brief overlap window (60 seconds) and immediate invalidation of the prior token upon first use of the new token.
- **Revoke / Unpair:** Either the hosted Org Admin (`/app/org/[id]`) or the local operator can immediately revoke an installation or match publication via `POST /api/v1/publications/{id}/revoke` or `POST /api/v1/devices/{id}/revoke`.
- Revoked credentials immediately return `401 Unauthorized`; local outbox halts delivery for that publication and records the event in the local audit trail (`.gamepath/publication-audit.jsonl`).

---

## 3. Publication Modes & Re-Identification Controls

Publication policy is configured hierarchically (**Organization ceiling → Team policy → Match override**). A match can only select a mode **at or below** the organization and team ceilings.

| Mode | Default? | What Leaves Local Machine | Explicitly Forbidden Fields | Re-Identification Check |
|---|---|---|---|---|
| `OFF` | **Yes (Default)** | Nothing (zero outbound sync calls) | Everything | N/A |
| `SCOREBOARD_ONLY` | No | Match metadata (match ID, set number, home/away scores, serving side, set scores, match status, revision, timestamp). Team display labels use org-approved scoreboard labels. | Roster, player names, jersey numbers, athlete IDs, rally event lists, lineups, notes, video paths. | Automated schema strip + runtime assertion: zero player/jersey fields allowed. |
| `APPROVED_AGGREGATE_STATS` | No | Everything in `SCOREBOARD_ONLY` + team-level aggregate statistics (team K, TA, AE, HIT%, AST, DIG, SA, ACE, SE, REC, RE, BS, BA, BE) and optional rotation-level aggregate summaries. | Individual player names, **jersey numbers** (can re-identify players on small rosters), athlete IDs, individual rally attributions, raw local DB dumps. | **Mandatory re-identification gate:** reject/strip any jersey numbers, single-player buckets, or sparse subgroup cells that could identify an individual athlete. |
| `APPROVED_IDENTIFIED_STATS_AND_RALLIES` | No | Everything above + approved identified player statistics, committed rally revisions, authorized event projections, and lineup/rotation snapshots. Requires verified org + applicable athlete/guardian consent record on file. | Medical/availability details, unapproved athletes (omitted or pseudonymized per policy), raw video paths, local file paths, LAN share tokens, private coach notes. | Only athletes with active consent/approval scope are included with identifiers; unapproved athletes are redacted to team-level or excluded per policy. |
| `SELECTED_EVIDENCE` *(Future / Gated)* | No (Disabled in MVP) | Explicit coach-selected rally evidence clips/metadata with separate media authorization grant. | Raw full-match video, unapproved clips. | Requires §16 media authorization grant; disabled until post-MVP approval. |

---

## 4. Durable Local Outbox Architecture

### 4.1 Local Storage & Durability
- Stored on the host machine in `.gamepath/publication-outbox.json` (atomic temp-file + rename, matching existing `.gamepath/*.json` reliability) with an append-only local audit log `.gamepath/publication-audit.jsonl`.
- Browser scorer UI continues syncing to the local live server (`localhost:3850`). The local publication worker (running inside the local server process, never directly from unauthenticated browser tabs) reads committed match revisions, applies the active publication mode filter/redactor, and enqueues outbox envelopes.

### 4.2 Outbox Envelope Schema (v1)

Every queued item has stable identifiers and monotonic ordering:

```json
{
  "schemaVersion": "1.0.0",
  "eventId": "evt_01J...",
  "idempotencyKey": "inst_01J...:match_01J...:rev_42:seq_108",
  "installationId": "inst_01J...",
  "orgId": "org_01J...",
  "teamId": "team_01J...",
  "matchId": "match_01J...",
  "publicationId": "pub_01J...",
  "publicationMode": "APPROVED_IDENTIFIED_STATS_AND_RALLIES",
  "sport": "volleyball",
  "recordKind": "official_match",
  "matchRevision": 42,
  "sequenceNumber": 108,
  "eventKind": "RALLY_COMMITTED",
  "provisional": false,
  "committedAt": "2026-12-19T16:42:10.120Z",
  "enqueuedAt": "2026-12-19T16:42:10.145Z",
  "payload": {
    "setId": "set_1",
    "rallyId": "rally_01J...",
    "rallyRevision": 1,
    "scoreAfter": { "home": 14, "away": 12 },
    "servingSide": "home",
    "events": []
  }
}
```

### 4.3 Event Kinds & Lifecycle
- `MATCH_SNAPSHOT`: Full authorized projection at `matchRevision` (used on initial publish or reconciliation).
- `RALLY_COMMITTED`: Committed rally revision (default: **only committed rallies are published**; provisional in-progress rallies are never sent unless explicitly enabled and tagged `"provisional": true`).
- `RALLY_CORRECTED`: Superseding revision (`rallyRevision: n+1`) referencing the same stable `rallyId`, with correction reason/audit metadata.
- `RALLY_TOMBSTONE`: Explicit undo/deletion of a previously published `rallyId` at `matchRevision`, preserving audit history rather than silently vanishing.
- `MATCH_STATUS_CHANGED`: Set end, match finalized, or publication paused.

---

## 5. API Contracts & Delivery Semantics

All endpoints require `Authorization: Bearer <installationToken>`, `Content-Type: application/json`, and `X-GamePath-Protocol: 1.0`. All payloads are validated against `packages/validation` Zod schemas; logs redact tokens, headers, and athlete identifiers.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/v1/devices/pair` | `POST` | Exchange one-time pairing code for scoped installation credential. |
| `/api/v1/devices/rotate` | `POST` | Rotate installation credential without interrupting active match sync. |
| `/api/v1/sync/batches` | `POST` | Submit ordered batch (up to 50 envelopes) of idempotent outbox updates. |
| `/api/v1/matches/{id}/snapshot` | `GET` | Authenticated hosted observer fetch of latest authorized match projection + cursor. |
| `/api/v1/matches/{id}/updates?cursor=...` | `GET` | Authenticated hosted observer incremental polling (MVP default; scoped realtime only if later justified). |
| `/api/v1/publications/{id}/revoke` | `POST` | Immediately stop future external publication and trigger hosted deletion/retention workflow. |

### 5.1 Idempotency, Ordering & Stale-Snapshot Protection
- **Idempotent upserts:** The server deduplicates on `(org_id, match_id, event_id)` and `idempotencyKey`. Re-sending an already-acknowledged event returns `200 OK` with `status: "duplicate_ignored"`.
- **Monotonic revision guard:** Each hosted match stores `latest_match_revision`. Any incoming `MATCH_SNAPSHOT` with `matchRevision < latest_match_revision` is **rejected/ignored as stale** so delayed or out-of-order deliveries can never overwrite a newer score.
- **Per-rally revision guard:** Each rally stores `rally_revision` and `tombstoned_at`. Older rally revisions cannot overwrite newer ones or resurrect a tombstoned rally unless a higher `matchRevision` explicitly supersedes it.
- **Batch acknowledgment:** `POST /api/v1/sync/batches` returns per-event results (`accepted`, `duplicate_ignored`, `rejected_stale`, `rejected_policy`) plus the server's `ackedSequenceNumber` and `serverTime`.

### 5.2 Offline Queue, Retries & Reconciliation
- **Backoff:** Exponential backoff with jitter (`1s → 2s → 4s → 8s → 16s → max 30s`) on network failure or `5xx`/`429`.
- **Hard stops:** `401` (revoked credential) or `403` (policy/scope revoked) stops retries immediately and surfaces an actionable banner to the local operator.
- **Reconciliation on reconnect:** If local queue exceeds a configurable compaction threshold (e.g., 200 queued events after a long offline gym session) or server reports a gap, the local worker sends an authoritative `MATCH_SNAPSHOT` at the latest `matchRevision` to resync cleanly without losing history.

---

## 6. Local & Hosted Observability (Sync Health UI)

- **Local scorer status bar:** Displays `Publication: OFF | Scoreboard | Aggregate | Full`, last successful sync timestamp, pending outbox queue count, connection state (`Connected`, `Retrying`, `Offline — queued locally`, `Revoked`), and a one-click **Pause / Revoke** control.
- **Hosted observer freshness indicator:** Displays `Live` (updated within threshold), `Delayed` (>10s since last heartbeat/update), or `Disconnected / Stale` with exact last-updated timestamp (in viewer's local timezone) so coaches never mistake stale data for live scores.
- **Rate limits & caching:** Per-installation rate limits on `/sync/batches`; per-user rate limits on `/matches/{id}/updates`; `Cache-Control: private, no-store` on all authenticated match responses.
