# GamePath — Media Ingestion, Authorization & Privacy Governance

**Status:** M0/P0 Design Specification (Draft — pending owner & legal approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §2, §16.1, §16.3, §16.8, §16.9)  
**Related Docs:** [Privacy & Data Flow](./PRIVACY-DATA-FLOW.md) · [Access Control](./ACCESS-CONTROL.md) · [Dataset Lineage](./DATASET-LINEAGE.md) · [Remote Tagger Workflow](./REMOTE-TAGGER-WORKFLOW.md)

---

## 1. Core Governance Principles

1. **Private local library by default:** Raw local videos stored under `videos/` and registered in `.gamepath/video-assets.json` remain strictly on the local host machine unless explicitly selected, previewed, authorized, and uploaded.
2. **Three separate authorization grants (never bundled):** Live report publication **never** implies media authorization. Every uploaded media asset must record explicit, independent boolean grants in `media_authorization_grants`:
   - `allow_external_annotation` — permits transfer to the private hosted workspace for offsite human tagging/review.
   - `allow_org_specific_training` — permits approved labels/clips to train models exclusively for the owning organization.
   - `allow_shared_commercial_training` — permits approved labels/clips to be pooled into shared commercial GamePath models (**default `false`**; requires separate opt-in and owner/legal policy **GATE-10**).
3. **Minor-footage safeguards (`contains_minors`):** Consistent with `services/video/gamepath_video/registry.py`, `contains_minors` defaults to `true`. When `contains_minors = true`, the upload gate requires recorded organization authorization **and** attestation of applicable athlete/guardian consent before transfer is enabled.
4. **No claim of automatic legal compliance:** Technical controls support governance, but **before any real external footage is transferred**, Nathan and school/legal stakeholders must review and approve organization agreements, athlete/guardian consent templates, vendor DPAs, and retention terms (**GATE-09**).

---

## 2. Local-to-Hosted Media Ingestion Pipeline (§16.3)

### 2.1 Pre-Upload Local Gate & Preview
1. Local operator selects specific authorized match/rally clips (never a bulk unreviewed folder upload).
2. Local UI displays an **exact export preview**: clip duration, source SHA-256, `contains_minors` flag, active authorization grant ID, purpose scopes, expiry date, and whether audio/metadata will be stripped.
3. **Privacy preprocessing (before leaving local host where feasible):**
   - Strip container/EXIF/GPS/device metadata (`ffmpeg -map_metadata -1`).
   - Strip audio track by default unless explicitly required by a task template (reduces incidental voice/name/crowd PII).
   - Mask unrelated identifiable content (e.g., sideline banners, scoreboards displaying school/student names) where feasible.
   - **Honest disclosure:** Pseudonymization and metadata stripping reduce exposure but **do not constitute true anonymity** when athletes are visually visible on video.

### 2.2 Resumable Outbound HTTPS Upload
1. Local uploader initiates `POST /api/v1/media/uploads/init` with `org_id`, `authorization_grant_id`, `source_sha256`, `byte_size`, `camera_stream_id`, `fps`, `timebase`, `match_id`, `set_id`, `rally_ids[]`, `sync_offsets`, and `clip_boundaries`.
2. Server validates the active authorization grant, deduplicates on `(org_id, source_sha256)`, and returns short-lived S3/R2 **presigned multipart upload URLs**.
3. Local uploader streams chunks over TLS with per-part checksums, automatic retry/resume on gym Wi-Fi drops, and finalizes via `POST /api/v1/media/uploads/{id}/complete`.
4. Server generates an optional browser-friendly H.264 proxy in the same private bucket, recording exact `proxy_to_source_offset_ms` and frame-rate mapping so every tagger timestamp maps back to original source frames without drift.

---

## 3. Private Storage, Playback & Anti-Leak Controls

| Control | Requirement |
|---|---|
| **Bucket policy** | Strictly private object storage; **zero public buckets**, zero directory listing, zero search-engine indexing. |
| **Encryption** | TLS 1.2+ in transit; AES-256 / SSE-KMS encryption at rest. |
| **Playback URLs** | Short-lived, task-scoped presigned URLs (e.g., **15-minute TTL**), minted only when the requesting user holds an active lease/review assignment for that exact `clip_id`. |
| **No unrestricted download** | No bulk/raw download endpoint for taggers. Set `Content-Disposition: inline`, disable right-click/download controls in player UI, and overlay a subtle **dynamic forensic watermark** (tagger ID + timestamp) during playback to deter screen capture. |
| **Audit logging** | Every upload init, upload complete, signed playback URL issuance, and grant change is logged in `audit_logs` (with signed query parameters redacted). |

---

## 4. Third-Party Video Sources & Terms Compliance (YouTube / Hudl)

- **M0 Audit Finding:** The current local admin portal (`lib/admin-video-server.ts`, `downloadYouTube()`) uses `yt-dlp` to download YouTube videos/playlists into local `videos/`.
- **Hard Hosted Rule:** GamePath's hosted ingestion pipeline **must never** accept YouTube URLs or run `yt-dlp` / scraping tools to pull third-party platform videos (YouTube and Hudl Terms of Service prohibit unauthorized downloading/redistribution).
- **Local Disposition (GATE-12):** Owner + legal review to decide whether local `downloadYouTube()` is removed or restricted; hosted ingestion accepts only first-party authorized footage uploaded by an authorized organization representative.

---

## 5. Authorization Record Schema

```json
{
  "grantId": "grant_01J...",
  "orgId": "org_01J...",
  "grantedByUserId": "usr_01J...",
  "containsMinors": true,
  "guardianConsentAttested": true,
  "consentDocumentRef": "dpa_2026_school_a_v1",
  "scopes": {
    "externalAnnotation": true,
    "orgSpecificTraining": true,
    "sharedCommercialTraining": false
  },
  "effectiveAt": "2026-12-19T00:00:00Z",
  "expiresAt": "2027-06-30T23:59:59Z",
  "revokedAt": null,
  "revokedByUserId": null,
  "revocationReason": null
}
```

---

## 6. Revocation, Retention & Deletion Lifecycle

1. **Immediate revocation (`POST /api/v1/media/grants/{id}/revoke`):**
   - Marks `revoked_at = NOW()` on the grant and all linked `media_assets`.
   - Immediately stops issuance of new signed playback URLs (`403 Forbidden`).
   - Transitions all `queued`, `assigned`, `in_progress`, `submitted`, and `review_required` tasks for affected clips to `revoked`.
   - Flags affected dataset versions and trained models for impact review ([Dataset Lineage](./DATASET-LINEAGE.md)).
2. **Retention & deletion:**
   - Active clips and proxies are deleted from private object storage on the approved retention schedule (e.g., upon `expires_at` or within 30 days of revocation), with storage-level lifecycle rules enforcing hard deletion.
   - Database metadata tombstones record deletion timestamp and operator for compliance audit.
3. **Required disclosure:** Every authorization and revocation screen explicitly informs organization admins that (a) previously viewed/captured media cannot necessarily be recalled, and (b) statistical weights already learned into a previously trained model cannot be guaranteed to be excised without retraining on a new dataset version excluding the revoked media.
