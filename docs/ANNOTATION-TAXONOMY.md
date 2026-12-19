# GamePath — Canonical Volleyball Annotation Taxonomy

**Status:** M0/P0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §16.4, §16.6, §16.8, §16.9)  
**Taxonomy Version:** `volleyball.v1.0.0`  
**Related Docs:** [Remote Tagger Workflow](./REMOTE-TAGGER-WORKFLOW.md) · [Dataset Lineage](./DATASET-LINEAGE.md) · [Model Training & Release](./MODEL-TRAINING-AND-RELEASE.md) · [Volleyball Dataset](./VOLLEYBALL-DATASET.md)

---

## 1. Purpose & Multi-Sport Design

This document defines the canonical, versioned label vocabulary for GamePath's external video annotation portal (`/app/training`). Every annotation record carries `sport: "volleyball"` and `taxonomy_version: "volleyball.v1.0.0"` so future sports can introduce parallel versioned taxonomies without breaking historical datasets.

**Critical alignment rule:** Annotation labels map cleanly to GamePath's deterministic stat engine (`packages/analytics`, `docs/VOLLEYBALL-DATASET.md`) without fabricating statistics. In particular, **a recovery after a block is an interpretation (`recovery`), never a fabricated `dig`**, and **an `assist` is derived from a `set` that leads to a `kill`**, not an independent contact type.

---

## 2. Canonical Label Hierarchy (P1 Temporal + P2 Spatial + P3 Tactical)

### 2.1 Rally & Segment Boundaries (Interval Annotations — P1)
| Label | Definition | Required Fields |
|---|---|---|
| `rally_interval` | From server ball toss/contact initiation (`start_media_ms`) to whistle/ball dead (`end_media_ms`). | `start_media_ms`, `end_media_ms`, `serve_media_ms`, `point_winner_side` (`near` | `far` | `replay` | `unknown`) |
| `dead_ball_interval` | Non-play time between rallies (substitutions, timeouts, court wipe). | `start_media_ms`, `end_media_ms` |
| `lineup_context` | Optional rally-start rotation & on-court pseudonymous player set per side. | `serving_side`, `near_rotation` (`1..6` | `unknown`), `far_rotation` (`1..6` | `unknown`), `on_court_actor_ids[]` |

### 2.2 Ball Contact & Action Classification (Timestamp Annotations — P1)
Every ball contact is labeled at the exact contact frame (`media_ms`) with an **action**, **outcome**, **actor** (pseudonymous ID or jersey token), and **visibility**:

| Canonical Action | Allowed Outcomes | Stat-Engine Mapping Notes |
|---|---|---|
| `serve` | `ace`, `in_play`, `error_net`, `error_out`, `error_foot_fault`, `unknown` | `ace` → SA + ACE (retains server); `error_*` → SA + SE (opponent point); `in_play` → SA. |
| `receive` | `rating_3` (perfect), `rating_2` (playable), `rating_1` (out of system), `overpass`, `error_shank`, `unknown` | Maps to REC, REC AVG, RE. **`overpass`** is distinct from `free_ball` (overpass is an unintentional return over net on receive/dig). |
| `set` | `in_system`, `out_of_system`, `dump_attack`, `error_ball_handling`, `unknown` | **Never label `assist` directly as a contact:** `assist` (AST) is deterministically derived when a `set` immediately precedes a teammate's `attack` with outcome `kill`. |
| `attack` | `kill`, `dug_in_play`, `blocked_terminal`, `blocked_recovered`, `error_net`, `error_out`, `error_antenna`, `tip_in_play`, `unknown` | `kill` → TA + K; `error_*` & `blocked_terminal` → TA + AE; `blocked_recovered` continues rally cleanly. |
| `block` | `solo_stuff` (point-ending, 1 blocker), `assist_stuff` (point-ending, 2+ blockers), `touch_in_play` (non-terminal), `error_net`, `error_reaches`, `unknown` | **Explicitly distinguishes block touch (`touch_in_play`) vs. point-ending block (`solo_stuff` / `assist_stuff`)** → BS / BA / BE. |
| `dig` | `playable`, `out_of_system`, `overpass`, `error`, `unknown` | Defensive save of an opponent's attack. |
| `pass` | `free_ball_pass`, `down_ball_pass`, `cover_pass`, `unknown` | Non-serve-receive, non-attack-dig ball control (e.g., passing a `free_ball`). |
| `free_ball` | `sent_over`, `error`, `unknown` | Intentional non-attack return over the net (distinct from unintentional `overpass`). |
| `joust` | `won_near`, `won_far`, `continued`, `unknown` | Simultaneous two-team contact at the net plane. |
| `recovery` | `kept_alive`, `error`, `unknown` | Saving a blocked attack or deflected ball on the attacking team's side. **Never mapped to `DIG`.** |

### 2.3 Visibility, Uncertainty & Refusal States (Mandatory — P1)
Taggers must **never** be forced to guess when video evidence is insufficient:
- `visibility`: `clear` | `partial_occlusion` | `occluded` | `off_frame` | `motion_blur`
- `certainty`: `certain` | `uncertain` | `ambiguous_rule`
- `actor_id`: pseudonymous player token (e.g., `near_j12`, `far_j04`) or `unknown_near` / `unknown_far` / `unknown`. Real athlete names are **never** shown to taggers or stored in tagger-facing payloads.

### 2.4 Spatial & Multi-Camera Extensions (P2) & Tactical/Pose (P3)
- **P2 Spatial:** `player_bbox` (`[x, y, w, h]` normalized `0..1`), `track_id`, `ball_point` (`x, y, visibility`), `court_homography` (4+ court corners + `calibration_confidence`), `court_xy` (meters in canonical 9m × 18m court frame), `attack_angle_deg`, `block_angle_deg`. **Rule:** Do not infer precise angles or court coordinates when `calibration_confidence < threshold` or camera angle is unsuitable.
- **P3:** Pose keypoints, body mechanics tags, and expert tactical interpretation labels (added via minor/major taxonomy version bump).

---

## 3. Timestamp, Frame & Multi-Camera Alignment Rules

1. **Canonical clock:** All timestamps are stored as integer milliseconds `media_ms` relative to the **source video's native presentation timestamp (PTS = 0)**, accompanied by `source_frame_index` and `source_fps_num/den`.
2. **Proxy-to-source mapping:** Hosted browser playback may use an H.264/MP4 proxy transcoded at constant frame rate for smooth frame stepping. Every clip manifest stores exact `proxy_to_source_offset_ms` and frame-rate mapping so every tagger mark resolves deterministically back to the source asset's `media_ms` and frame index.
3. **Frame snapping:** Consistent with `services/video/gamepath_video/touches.py`, contact marks snap to the nearest frame boundary (`round(media_ms / frame_duration_ms)`).
4. **Multi-camera synchronization:** Consistent with `services/video/gamepath_video/angles.py`, multiple fixed cameras covering the same set share a canonical `sync_anchor` (e.g., a crisp serve contact or referee whistle visual cue) recording `offset_ms` and optional linear `drift_ppm` per `camera_stream_id`.

---

## 4. Mapping from Existing `services/video` Marks

| Existing Local Module | Current Fields | Mapping to `volleyball.v1.0.0` |
|---|---|---|
| `registry.py` (`.gamepath/video-assets.json`) | `asset_id` (UUID), `sha256`, `contains_minors`, probe metadata | Maps 1:1 to `media_assets` (`source_asset_id`, `source_sha256`, `contains_minors`). |
| `anchors.py` & `rallies.py` | First serve, set end, sample rally `start/serve/dead` windows | Imports as `rally_interval` with `provenance: "local_import_proposed"` (never auto-approved ground truth). |
| `touches.py` | `media_ms`, `x, y`, `jersey` (or unknown), `side`, `court_x, court_y`, `updated_at` | Imports as proposed contact marks; P1 taggers add `action`, `outcome`, `visibility`, `certainty`. Preserves optimistic concurrency via revision/timestamp. |
| `court.py` & `players.py` | Court calibration & per-frame player marks | Maps directly to P2 `court_homography` and `player_bbox` schemas. |
| `angles.py` | Multi-camera shared sync instant | Maps directly to `sync_anchors` per `camera_stream_id`. |

---

## 5. Taxonomy Versioning & Backward Compatibility

- Format: `<sport>.v<MAJOR>.<MINOR>.<PATCH>` (e.g., `volleyball.v1.0.0`).
- **PATCH:** Clarification of instructions/examples only; zero schema change.
- **MINOR:** Additive optional labels/outcomes (e.g., new P2 spatial fields); backward compatible with existing readers.
- **MAJOR:** Renaming, splitting, or changing semantics of existing labels; requires an explicit migration map and new dataset version.

---

## 6. Ambiguity Guidelines & Starter Qualification Examples

1. **Tip vs. Open-Hand Attack:** Label as `attack` with outcome `tip_in_play` (if kept alive) or `kill` (if terminal).
2. **Blocked Attack Recovered by Attacking Team:** Label hitter's contact `attack / blocked_recovered`, blocker's contact `block / touch_in_play`, and attacker-side save `recovery / kept_alive` (not `dig`).
3. **Overpass vs. Free Ball:** If the passer intended to pass to their setter but the ball crossed the net, label `receive / overpass` or `dig / overpass`. If the team intentionally sent an easy third-contact ball over, label `free_ball / sent_over`.
4. **Qualification Pack (P1 Starter Examples):** Every new tagger must pass a 10-clip synthetic/authorized qualification benchmark covering: (a) clean ace, (b) service error, (c) perfect receive → set → kill (verifying no direct `assist` label), (d) blocked terminal vs. blocked recovered, (e) overpass vs. free ball, (f) joust at net, (g) occluded jersey marked `unknown_near`, (h) uncertain contact marked `uncertain`. Minimum pass threshold is calibrated against senior reviewer gold labels before unlocking paid/production queues.
