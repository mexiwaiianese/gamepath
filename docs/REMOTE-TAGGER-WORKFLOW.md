# GamePath — Remote Tagger & Reviewer Operational Workflow

**Status:** M0/P1 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §16.2, §16.4, §16.5, §16.8, §16.9)  
**Related Docs:** [Annotation Taxonomy](./ANNOTATION-TAXONOMY.md) · [Access Control](./ACCESS-CONTROL.md) · [Media Authorization](./MEDIA-AUTHORIZATION.md) · [Dataset Lineage](./DATASET-LINEAGE.md) · [Annotation Test Plan](./ANNOTATION-TEST-PLAN.md)

---

## 1. End-to-End Offsite Workflow Overview

Remote taggers and reviewers work exclusively through the hosted web workspace (`/app/training/*`) over HTTPS. They **never** need LAN access, VPNs, local GamePath installations, school rosters, athlete profiles, or medical data.

```mermaid
stateDiagram-v2
  [*] --> queued: Manager creates batch
  queued --> assigned: Manual assign or tagger claims lease
  assigned --> in_progress: Tagger opens clip & saves first draft
  in_progress --> queued: Lease expired / admin force-release
  in_progress --> submitted: Tagger clicks Submit
  submitted --> review_required: Routed to QA (sample, disagreement, or mandatory P1)
  review_required --> approved: Reviewer approves / adjudicates
  review_required --> returned: Reviewer returns with feedback
  returned --> in_progress: Tagger revises & resubmits
  review_required --> rejected: Clip unusable / failed QA
  queued --> revoked: Media authorization revoked
  assigned --> revoked: Media authorization revoked
  in_progress --> revoked: Media authorization revoked
  submitted --> revoked: Media authorization revoked
  review_required --> revoked: Media authorization revoked
```

---

## 2. Remote Tagger Accounts & Bridging Existing Roster

- **Existing repo seed:** `admin-video-portal` (`lib/tagger-roster.ts`, `docs/TAGGER-ROSTER.md`) already defines `Tagger` fields (`name`, `email`, `phone`, `organization`, `notes`, `invitedAt`, `deactivationDate`) and derived `isTaggerActive()` logic.
- **Hosted upgrade (P1):** Replace the local JSON roster with hosted authenticated accounts backed by `users` + `tagger_profiles` + `memberships`.
  - Invitation-only onboarding with 7-day expiring invite links and email verification.
  - `deactivation_date` remains the authoritative lifecycle cutoff: when reached, active sessions are terminated, active task leases are returned to `queued`, and login is blocked.
  - Privileged annotation roles (`annotation_admin`, `reviewer`, `model_admin`) require **MFA**.
  - **Pseudonymous view:** Taggers see only `clip_code` (e.g., `VB-2026-0042-R07`), `near_side` / `far_side`, and jersey tokens (`near_j12`). Real school, team, and athlete names are stripped from all tagger API responses.

---

## 3. Assignment Queue, Leases & Claim Locks

To prevent duplicate accidental work and stalled clips, every task assignment uses a **server-enforced lease**:
1. **Batch creation (`/app/training/admin`):** `annotation_admin` creates batches specifying `sport`, `task_type` (e.g., `p1_rally_contacts`), `clip_ids[]`, `difficulty`, `required_qualification`, `priority`, `due_at`, and `overlap_rate` (e.g., 20% blind dual-tagging + 5% gold-standard injection).
2. **Claiming & leasing:** An eligible qualified tagger claims the next `queued` task (or opens a manually assigned task). The server atomically sets `status = assigned`, `leased_by = user_id`, `lease_expires_at = NOW() + 60 min`, and increments `lock_version`.
3. **Heartbeat & autosave renewal:** While the tagger's editor tab is active, periodic heartbeats (every 5 min) extend `lease_expires_at` up to a max continuous lease (e.g., 4 hours).
4. **Expiry & force-release:** If `lease_expires_at` passes without submission (or `annotation_admin` clicks **Force Release / Reassign**), the task returns to `queued` (preserving any autosaved draft as a non-submitted revision for audit) and the previous tagger's playback URL expires.
5. **Optimistic concurrency:** Every save/submit includes `expected_revision`. Stale tabs or concurrent submissions after reassignment return `409 Conflict` and prompt clean reload—never silently overwriting newer work.

---

## 4. Keyboard-First Tagging Workspace UX (`/app/training/tasks/[id]`)

Designed for high-precision desktop tagging (with responsive tablet support for review/light tasks):
- **Video controls:** Play/Pause (`Space`), step back/forward 1 frame (`,` / `.`), step back/forward 5 frames (`Shift+, / Shift+.`), slow motion `0.25x / 0.5x / 1x / 1.5x` (`[` / `]`), loop current 3-second window (`L`).
- **Annotation shortcuts:** Quick-key action palette (`1–9` for serve, receive, set, attack, block, dig, pass, free ball, recovery), outcome sub-keys, `U` for `uncertain`, `O` for `occluded`, `Ctrl/Cmd+Z` undo, `Ctrl/Cmd+Shift+Z` redo.
- **Pre-tagging from local rally logs:** When a clip was exported with local scorer rally logs, those events appear on the timeline in a visually distinct **"Proposed (Local Log)"** track with `provenance: "local_import_proposed"`. Taggers must verify, adjust timestamps/outcomes, or reject them; proposed labels **never** become approved ground truth automatically.
- **Autosave & reconnect:** Every edit debounces (e.g., 1.5s) to `POST /api/v1/training/tasks/{id}/draft` and mirrors to in-memory/IndexedDB local recovery buffer. If the tagger's internet drops, the editor displays `Offline — changes buffered locally` and syncs cleanly on reconnect without losing marks.
- **Explicit submit:** Clicking **Submit Task** runs client + server completeness checks (e.g., rally boundaries valid, every mark has action + outcome + visibility), freezes the immutable `annotation_revision`, and releases the lease.

---

## 5. Blind Overlap, Disagreement Resolution & Quality Assurance (`/app/training/review`)

1. **Blind independence:** On dual-tagged clips, Tagger A and Tagger B work on separate assignment rows for the same clip. **Neither tagger can see the other's labels or identity before both submit.**
2. **Automated disagreement detection:** Upon dual submission, the server compares:
   - Contact timestamp alignment (tolerance window, e.g., `±100 ms` / `±3 frames` at 30 fps).
   - Action classification match.
   - Outcome match.
   - Pseudonymous jersey/actor match.
   Any mismatch flags the clip as `disagreement_detected` and routes it to `/app/training/review`.
3. **Senior reviewer adjudication:** The `reviewer` opens a side-by-side timeline diff comparing Tagger A, Tagger B, and any local proposed labels, inspects the video frame-by-frame, selects or edits the canonical ground truth, records a structured `adjudication_reason`, and marks the resulting revision `approved` (or `returned` with per-mark feedback to the tagger).
4. **Immutable audit trail:** Original tagger submissions, drafts, reviewer edits, adjudication reasons, and timestamps are all preserved permanently. **Only `approved` revisions can ever enter a training dataset.**

---

## 6. Qualification, Metrics & Compensation Guardrails

- **Qualification gates:** Each task type requires completing an in-app interactive tutorial and passing a blinded qualification test (minimum 85%+ agreement on action/outcome and within ±100 ms timestamp accuracy on gold clips, calibrated during P1).
- **Quality metrics tracked per tagger (visible in `/app/training/admin`):**
  - Inter-tagger agreement (Cohen's κ / F1 on overlap clips).
  - Gold-standard accuracy (injected blindly into production queues).
  - Reviewer correction rate (% of marks edited during review).
  - Median active time per rally / clip and cost per **approved** annotation.
- **Compensation guardrails (Owner Approval Gate — GATE-08):**
  - Track compensation by **approved task** or verified active time—**never** incentivize raw submission speed at the expense of accuracy (e.g., returned/rejected tasks do not earn bonus speed payouts).
  - Payment rates, contractor terms, and payment provider require explicit Nathan approval before any paid offsite tagging begins.

---

## 7. Manuals & In-App Tutorial Outlines (Milestone Deliverables)

Per §16.9, every P1+ milestone ships with updated user-facing materials:
1. **Tagger Manual (`docs/manuals/TAGGER-MANUAL.md` — P1):** Account setup, keyboard shortcuts cheat sheet, taxonomy decision tree, how to mark uncertain/occluded plays, handling pre-tagged proposals, offline recovery.
2. **Reviewer Manual (`docs/manuals/REVIEWER-MANUAL.md` — P1):** Adjudication standards, resolving timestamp vs. semantic disagreements, writing constructive return feedback, flagging systemic taxonomy ambiguities.
3. **In-App Interactive Walkthroughs:** First-login guided overlay on `/app/training/tasks/[id]` using a synthetic 15-second rally clip, plus contextual `?` taxonomy drawer with side-by-side video examples for tricky edge cases (overpass vs. free ball, blocked recovery vs. dig, set vs. derived assist).
