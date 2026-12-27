# GamePath — Model Training, Active Learning, Release Governance & Cost Estimates

**Status:** M0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §16.7, §16.8, §16.9)  
**Related Docs:** [Annotation Taxonomy](./ANNOTATION-TAXONOMY.md) · [Dataset Lineage](./DATASET-LINEAGE.md) · [Media Authorization](./MEDIA-AUTHORIZATION.md) · [Annotation Test Plan](./ANNOTATION-TEST-PLAN.md)

---

## 1. Evolution from Current Local Prototype

- **Current baseline (verified in M0 Audit):** `services/video/gamepath_video/train.py` and `contact_model.py` implement a dependency-light statistical contact model trained locally on human touch marks from a single named recording (`"sr v herr2.mp4"`), holding out ~1/5 of rallies with zero GPU requirement.
- **Target private Python CV service (P2+):** Keep `services/video/` as an isolated private Python service. Candidate deep-learning stack is **PyTorch + OpenCV** (selected only after P1/P2 dataset baseline justifies moving beyond statistical baselines).
- **Privacy invariant:** Training runs **only** locally (e.g., `N8_DellOpti` at $0 cloud compute) or on explicitly owner-approved dedicated private compute with zero third-party data retention. **Never** send private footage or athlete labels to hosted third-party AI APIs.
- **Deterministic authority:** The deterministic volleyball stats engine (`packages/analytics`) remains authoritative. Model outputs are always **suggestions** carrying confidence scores and timestamp/frame evidence, remaining human-correctable at every stage.

---

## 2. Reproducible Training Runs & Experiment Tracking

Every training run recorded in `training_runs` captures:
- `run_id`, `git_commit_sha`, `dataset_version` (and `manifest_sha256`), `taxonomy_version`.
- `training_purpose` (`org_specific` vs. `shared_commercial`) — enforcing that org-only datasets produce org-scoped artifacts only.
- Exact hyperparameters/config JSON, random `seed`, hardware/compute descriptor, training wall-clock time, and estimated compute cost.
- Signed/checksummed output artifact (`artifact_sha256`) and held-out evaluation report.

---

## 3. Held-Out Evaluation & Release Acceptance Gates

Models are evaluated strictly on **unseen held-out matches** (`test` split from [Dataset Lineage](./DATASET-LINEAGE.md)):
- **Temporal & Action Metrics (P1/P2):** Per-class Precision / Recall / F1 across all canonical actions & outcomes, plus temporal contact localization error (median & p95 `|pred_ms - gt_ms|` in ms and frames).
- **Spatial & Tracking Metrics (P2):** Detection mAP, multi-object tracking identity switches (IDF1 / MOTA), court homography reprojection error (cm).
- **End-to-End Rally Interpretation (P3/P4):** Rally boundary IoU, sequence-level event agreement against human scorer ground truth, and explicit **failure-case breakdown with sample sizes**.
- **No invented accuracy promises:** Release thresholds are established empirically from the P2 baseline and coach-reviewed usefulness requirements—comparing every candidate model against both the **prior released model** and the **manual baseline**.
- **No automatic promotion:** Every promotion requires explicit `model_admin` sign-off and owner release-policy approval (**GATE-11**).

---

## 4. Active Learning & Model-Assisted Pre-Tagging (P3)

1. The current **validated** model generates proposed labels on newly ingested clips (`provenance: "model_proposed"`, with per-mark confidence).
2. **Prioritization queue:** Active learning surfaces clips with high model uncertainty, rare action classes (`joust`, `recovery`, `overpass`), underrepresented camera angles/lighting, or high tagger disagreement.
3. **Bias & drift safeguards:** Retain a fixed percentage (e.g., 15–20%) of **random sampling** and **blind unassisted human clips** (no pre-tags shown) to catch systematic model blind spots and confirmation bias.
4. **Controlled feedback loop:** Human corrections feed the **next immutable dataset version**—never uncontrolled online weight updates. Measure actual annotation time and accuracy changes rather than promising a fixed % labor reduction.

---

## 5. Model Registry, Local Distribution & Rollback

- **Registry (`/app/training/models`):** Stores `model_id`, `version`, `compatible_app_versions`, `dataset_version`, `evaluation_summary`, `artifact_sha256`, cryptographic signature, `training_purpose` scope, and `status` (`candidate` | `approved` | `deprecated` | `revoked`).
- **Controlled local distribution:** Local installations verify artifact SHA-256 and signature before activating a new model pack. Operators trigger explicit opt-in updates and can **one-click rollback** to the previous known-good model version locally without internet access.
- **P4 Real-Time Inference & Mandatory Manual Fallback:** Live local inference must remain 100% offline-capable. If inference latency exceeds frame budget, GPU/CPU is unavailable, or confidence drops, GamePath seamlessly falls back to manual scoring with zero interruption.

---

## 6. Owner Governance Gates (Required Before Paid Execution)

- **GATE-03:** Cloud storage & database provider, US region, budget cap, spend alerts.
- **GATE-08:** Remote tagger staffing, hourly/per-task compensation rates, payment provider.
- **GATE-10:** Shared commercial model-training rights policy.
- **GATE-11:** Model release policy and empirical promotion thresholds.

---

## 7. Planning Cost Estimates (Storage, Egress, Annotation Labor & Training Compute)

> **Planning Estimates Only — Not Approved Spend:** Figures below are order-of-magnitude planning estimates to support Nathan's budget decision (**GATE-03**, **GATE-08**). No paid services or contractor engagements will be started without explicit approval.

### Assumptions
- 1080p H.264 match clip set ≈ **2.5 GB/match** raw/selected clips + **1.0 GB/match** browser proxy ≈ **3.5 GB/match** stored.
- Average volleyball match ≈ **120 rallies** (~12–15 minutes of active rally clip video after dead-ball trimming).
- Offsite tagging throughput (P1 temporal contacts + 20% blind overlap + reviewer QA): ~**2.5–3.5 total person-hours per match** (manual baseline, prior to P3 model pre-tagging).
- Egress estimate compares **Cloudflare R2 ($0 egress)** vs. **AWS S3/CloudFront (~$0.085–$0.09/GB)** assuming each clip is streamed ~3× (tagger + overlap/reviewer + QA).

| Cost Category | P1 Synthetic / Pilot (10 matches, ~35 GB) | Early Growth (100 matches, ~350 GB) | Scale Year 1 (500 matches, ~1.75 TB) | Notes & Cost Controls |
|---|---|---|---|---|
| **Private Object Storage** | **$0.50–$1 / mo** (R2 ~$0.015/GB-mo; S3 ~$0.023/GB-mo) | **$5–$8 / mo** | **$26–$40 / mo** | Apply lifecycle deletion on expired/revoked clips to cap growth. |
| **Video Playback Egress** | **$0 / mo** on R2 *(vs. ~$9 total on S3)* | **$0 / mo** on R2 *(vs. ~$90 on S3)* | **$0 / mo** on R2 *(vs. ~$450 on S3)* | **R2 eliminates egress cost**, which is otherwise a major driver for repeated frame-stepping playback. |
| **Hosted Web + Postgres (Portal)** | **$0–$25 / mo** (starter/free tiers) | **$25–$60 / mo** (Pro web + starter Postgres) | **$75–$150 / mo** (dedicated Postgres + backups) | Set hard provider spend alerts before provisioning. |
| **Annotation & Review Labor** *(variable, one-time per match)* | **$0** (internal/volunteer pilot) or **$450–$1,050** (at $18–$30/hr × 25–35 hrs) | **$4,500–$10,500** (250–350 hrs @ $18–$30/hr) | **$22,500–$52,500** *(before any measured P3 pre-tagging savings)* | Largest cost driver. Start with targeted high-value rallies, strict qualification, and owner-approved rates (**GATE-08**). |
| **Training Compute** | **$0** (local `N8_DellOpti` CPU/local baseline) | **$0 local** or **$50–$200** (on-demand private single-GPU runs, e.g., ~$0.50–$1.50/hr × 50–150 hrs) | **$0 local** or **$300–$1,200 / yr** (periodic private GPU retraining runs) | Keep P0–P2 on local hardware ($0); only approve private cloud GPU if dataset scale outgrows local compute. |
