# GamePath — Dataset Contracts & Immutable Lineage

**Status:** M0/P0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §16.6, §16.8, §16.9)  
**Related Docs:** [Annotation Taxonomy](./ANNOTATION-TAXONOMY.md) · [Media Authorization](./MEDIA-AUTHORIZATION.md) · [Model Training & Release](./MODEL-TRAINING-AND-RELEASE.md) · [Annotation Test Plan](./ANNOTATION-TEST-PLAN.md)

---

## 1. Purpose

Every model GamePath trains must be **100% reproducible, consent-compliant, leakage-free, and auditable** back to the exact source media hashes, human reviewers, and authorization grants that produced its training data.

---

## 2. Stable Cross-System Identifiers

| Entity | ID Format | Authoritative Origin | Link Across Local / Hosted / Training |
|---|---|---|---|
| Organization | `org_<ulid>` | Hosted DB | Stored on paired local installation & org-scoped exports |
| Match | `match_<ulid>` | Local scorer (or Hosted schedule) | Preserved in outbox sync, clip manifests, and dataset items |
| Rally | `rally_<ulid>` | Local scorer (or `clip_rally_<ulid>` if video-only) | Links local rally logs ↔ proposed pre-tags ↔ approved annotations |
| Media Asset | `asset_<uuid>` + `sha256` | `services/video/gamepath_video/registry.py` | Immutable content-addressed identity across local & private bucket |
| Camera Stream | `cam_<ulid>` | Asset ingest / `angles.py` | Groups multi-camera angles of the same set/match |
| Clip | `clip_<ulid>` | Hosted clip manifest | Scoped segment (`start_media_ms..end_media_ms`) assigned to taggers |
| Annotation | `ann_<ulid>` + `revision` | Annotation portal | Immutable per-revision record with author, reviewer, and provenance |
| Dataset Version | `ds_<sport>_v<semver>` | Dataset builder | Immutable snapshot with SHA-256 manifest digest |

**Identity separation rule:** Tagger-facing and training-facing datasets store **pseudonymous actor IDs** (`near_j12`, `actor_01J...`) only. Any mapping back to an organization's real athlete roster lives exclusively in the tenant-scoped hosted core tables and is **never** included in annotation payloads or training dataset exports.

---

## 3. Promotion Pipeline: Raw Mark → Reviewed Label → Approved Snapshot

1. **Draft / Raw Marks (`status: draft | submitted`):** Tagger edits, autosaves, and imported local rally proposals (`provenance: local_import_proposed | model_proposed | human_tagger`). **Strictly excluded from all training exports.**
2. **Reviewed & Adjudicated Labels (`status: approved`):** Only revisions explicitly approved by a qualified `reviewer` (or passed automated single-tagger QA rules after qualification calibration) receive `approved_at` and `reviewer_id`.
3. **Immutable Dataset Snapshot (`dataset_versions`):** Created by `model_admin` via a deterministic builder that selects **only** `status = approved` items whose underlying `media_authorization_grants` are active, unexpired, unrevoked, and match the requested `training_purpose` (`org_specific_training` vs. `shared_commercial_training`).
4. **Hard Exclusion Gate:** Unapproved, returned, rejected, disputed, or revoked annotations are enforced out both in SQL query predicates and in a post-export manifest validator (zero-tolerance automated check).

---

## 4. Grouped Train / Validation / Test Split Rules (Zero Data Leakage)

Random frame-level or rally-level splitting across a match causes severe optimistic bias (the model memorizes gym lighting, jerseys, and camera background). Note: the existing local prototype (`services/video/gamepath_video/train.py`) holds out ~1/5 of rallies within a single recording (`"sr v herr2.mp4"`); P2+ production datasets replace that with strict **grouped splits**:

1. **Primary split key:** Group by **`match_id`** (and ideally by **`team_id` / `venue_id`** once multi-school footage exists) so all rallies from a given match land exclusively in **one** of `train`, `val`, or `test`.
2. **Multi-camera & near-duplicate lock:** All alternate camera angles (`camera_stream_id` sharing a `match_id` / `sync_anchor`) and overlapping/near-duplicate clips are pinned to the **exact same split**.
3. **Stratified coverage tracking:** Every dataset manifest records coverage histograms across camera angle, lighting/gym, sport level, team count, and rare play types (`joust`, `recovery`, `overpass`, `solo_stuff`) to guide active learning.

---

## 5. Immutable Dataset Manifest & Export Formats

Each dataset version writes an immutable `manifest.json` plus cryptographic SHA-256 checksums for every exported file:

```json
{
  "datasetVersion": "ds_volleyball_v1.0.0",
  "sport": "volleyball",
  "taxonomyVersion": "volleyball.v1.0.0",
  "trainingPurpose": "org_specific_training",
  "allowedOrgIds": ["org_01J..."],
  "createdAt": "2027-02-01T18:00:00Z",
  "createdBy": "usr_model_admin",
  "splitStrategy": "grouped_by_match_and_camera_v1",
  "preprocessingConfig": { "targetFps": 30, "frameSnap": true, "audioStripped": true },
  "counts": { "matches": 12, "clips": 840, "approvedContacts": 4920, "train": 580, "val": 130, "test": 130 },
  "artifacts": [
    { "path": "annotations.jsonl", "sha256": "..." },
    { "path": "annotations.csv", "sha256": "..." },
    { "path": "splits.json", "sha256": "..." }
  ],
  "manifestSha256": "..."
}
```

### Supported Export Formats (Consumed by `services/video`)
- **P1 Temporal / Event Datasets:** Documented **JSONL** (canonical, one record per clip/rally with nested timestamped contacts, provenance, reviewer ID, grant ID) + flat **CSV** for tabular inspection.
- **P2 Spatial / Tracking Datasets:** **COCO JSON** (bounding boxes, court keypoints) + **MOT / tracking JSONL** (frame-indexed `track_id` trajectories) + private media reference manifest (local path or short-lived authenticated fetch descriptor — never public URLs).

---

## 6. Revocation & Tombstone Impact on Datasets & Models

When a `media_authorization_grant` is revoked:
1. All `dataset_items` referencing that grant's `media_asset_id` are marked `revoked_at = NOW()`.
2. **Future datasets:** The dataset builder automatically excludes all revoked assets/annotations—cannot be overridden.
3. **Existing datasets & trained models:** The system queries `dataset_versions` and `training_runs` linked to the revoked asset, marks them `impact_review_required = true`, notifies `model_admin` and `org_admin`, and queues a clean retraining dataset version (`vX.Y.Z+1`) when required by org/legal policy.
