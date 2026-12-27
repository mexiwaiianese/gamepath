# GamePath — Identity & Access Control Specification

**Status:** M0 Design Specification (Draft — pending owner approval)  
**Spec Basis:** `GamePath-External-Site-Buildout.md` (Revision 2, §5, §6, §16.2)  
**Related Docs:** [External Site Architecture](./EXTERNAL-SITE-ARCHITECTURE.md) · [Privacy & Data Flow](./PRIVACY-DATA-FLOW.md) · [Remote Tagger Workflow](./REMOTE-TAGGER-WORKFLOW.md) · [Media Authorization](./MEDIA-AUTHORIZATION.md)

---

## 1. Security Model & Non-Negotiable Rules

1. **Deny by default:** Every route, API handler, media playback URL, and database query denies access unless an explicit server-side authorization check succeeds for the authenticated principal, role, tenant (`org_id`), and object scope.
2. **Server-side enforcement everywhere:** UI navigation hiding is never a security boundary. Authorization is enforced in server-side route handlers / service layer **and** reinforced by PostgreSQL Row-Level Security (RLS) on tenant-scoped tables.
3. **No public rosters or discoverable minor profiles:** Unauthenticated requests can access only the 14 public marketing/auth/legal routes (§4). No athlete profile, team roster, match report, or media clip is publicly browsable or guessable by ID.
4. **No cross-tenant leakage:** Direct URL guessing (e.g., `/app/matches/<other-org-id>` or `/api/v1/matches/<other-org-id>`) returns `403 Forbidden` or `404 Not Found` without revealing whether the target resource exists in another tenant.
5. **Separation of privileges:** Platform support access is time-limited, justified, and audited. In the annotation portal (§16.2), **Reviewer** and **Model Administrator** privileges are separated from general taggers and from each other.

---

## 2. Role Definitions

### 2.1 Core Platform Roles (§6)
| Role | Scope | Capabilities & Restrictions |
|---|---|---|
| `platform_admin` | Platform-wide (restricted) | Operational health, org provisioning, abuse/security response. **No standing access to private org match/athlete/video data**; support access requires time-limited, reason-logged elevation (`support_access_grants`). |
| `org_admin` | Organization | Manage org settings, teams, seasons, invitations, role assignments, publication ceilings, consent & media authorization grants, device pairing/revocation, and org audit logs. Cannot grant media rights beyond applicable org/guardian permissions. |
| `coach` | Assigned team(s) | Read-only live & historical match reports, analytics, insights, and authorized athlete profiles for assigned teams. Cannot modify official match records or manage org billing/invitations. |
| `statistician` | Assigned team(s) / match(es) | Pair local scoring devices (if permitted by org admin) and publish/manage external publication for **assigned matches only**. |
| `observer` | Assigned team(s) / match(es) | Strictly read-only access to authorized live/post-match reports. Cannot modify any records, export PII, or view admin/audit views. |
| `athlete` *(Phased — Owner Gate)* | Self only | View only their own authorized profile, metrics, and evidence. Disabled in initial pilot unless Nathan approves athlete accounts. |
| `guardian` *(Phased — Owner Gate)* | Linked minor athlete(s) only | View only linked minor's authorized records and manage guardian consent/revocation. Requires verified `guardian_links`. |
| `recruiter` *(Disabled in MVP)* | None (Feature-flagged OFF) | Permanently disabled until separate verified consent, portability, and sharing workflows are approved and built. |

### 2.2 External Annotation & Model Training Roles (§16.2)
| Role | Scope | Capabilities & Restrictions |
|---|---|---|
| `annotation_admin` (Training Manager) | Authorized training workspace | Create task batches, templates, assignments, leases/reassignments; monitor quality, throughput, and compensation logs. Cannot unilaterally expand org media consent grants. |
| `remote_tagger` | **Assigned tasks only** | Access `/app/training/tasks` and `/app/training/tasks/[id]` for currently leased/assigned clips only. Sees **pseudonymous actor/clip IDs only**. **Zero access** to LAN, local install, org analytics, rosters, athlete profiles, medical data, or other taggers' unsubmitted work. |
| `reviewer` (Senior Tagger / QA) | Assigned review queue | Access `/app/training/review`; inspect blind duplicate submissions after independent submission, adjudicate disagreements, approve/return/reject annotations, provide tagger feedback. Separated from `model_admin`. |
| `model_admin` | Datasets & model registry | Access `/app/training/datasets` and `/app/training/models`; export approved datasets, record training runs/evaluations, register signed model releases, manage rollout/rollback. Separated from `reviewer`. |

---

## 3. Permission Matrix (Summary)

| Resource / Action | Platform Admin | Org Admin | Coach | Statistician | Observer | Athlete / Guardian | Remote Tagger | Reviewer | Annotation Admin | Model Admin |
|---|---|---|---|---|---|---|---|---|---|---|
| Org settings, invites, audit log | Support-elevated | **RW** | — | — | — | — | — | — | — | — |
| Publication policy & device revoke | Support-elevated | **RW** | R | Assigned match | — | — | — | — | — | — |
| Live/historical match report | — | R | **R (team)** | **R (assigned)** | **R (assigned)** | Self/linked* | — | — | — | — |
| Athlete longitudinal profile | — | R (authorized) | R (team) | — | — | Self/linked* | — | — | — | — |
| Media authorization & revocation | — | **RW (org)** | — | — | — | Revoke self* | — | — | R (scope only) | R (scope only) |
| Annotation task (assigned clip) | — | — | — | — | — | — | **RW (leased)** | R (review) | R (meta) | — |
| Annotation review / adjudication | — | — | — | — | — | — | — | **RW** | R | — |
| Approved dataset export | — | — | — | — | — | — | — | — | R (manifests) | **R/Export** |
| Model registry & release | — | — | — | — | — | — | — | — | — | **RW** |

**Athlete/Guardian access is gated behind Owner Approval for initial pilot.*

---

## 4. Authentication, Invitations, MFA & Session Controls

1. **Account verification:** Email verification is mandatory before any account can accept an invitation or access `/app/*`.
2. **Explicit invitations:** Pilot accounts are invitation-only. Invitations store a one-way token hash, target email, `org_id`/workspace, intended role, scope, `expires_at` (default 7 days), and `revoked_at`. Invitations can be revoked at any time prior to acceptance.
3. **MFA enforcement:** Multi-Factor Authentication (TOTP authenticator app or passkey/WebAuthn) is **mandatory** for:
   - `platform_admin`
   - `org_admin`
   - `annotation_admin`
   - `reviewer`
   - `model_admin`
   Recommended (and org-enforceable) for coaches, statisticians, and remote taggers.
4. **Session expiration & revocation:**
   - Short-lived access sessions with sliding idle timeout (e.g., 30 min for privileged roles, 12 hours for coaches/taggers) and absolute max lifetime (24 hours for privileged roles, 7 days standard).
   - Immediate session invalidation on password reset, MFA change, role downgrade, or account deactivation (bridging `deactivation_date` from `lib/tagger-roster.ts`).
5. **Deactivation enforcement for remote taggers:** Consistent with `docs/TAGGER-ROSTER.md`, if `deactivation_date <= CURRENT_DATE`, the tagger's active sessions are revoked, active task leases are expired/returned to queue, and login is blocked.

---

## 5. Time-Limited Platform Support Access

Platform administrators do **not** have standing read access to private school data or video clips. To investigate a support ticket:
1. Support requests a `support_access_grant` specifying `org_id`, `ticket_id`, `reason`, and `expires_at` (max 4 hours).
2. Org Admin approves the grant (or break-glass policy triggers immediate org notification).
3. Every read performed under the grant is logged to the org's visible `audit_logs` with actor, timestamp, endpoint, and resource ID.

---

## 6. Audit Logging Requirements

Append-only `audit_logs` record:
- Authentication events (login, failed login, MFA enrollment/challenge, logout, session revocation).
- Invitation creation, acceptance, expiration, and revocation.
- Role/membership changes and support-access elevation.
- Publication mode changes, device pairing, credential rotation, and publication revocation.
- Media authorization grants, revocations, clip playback URL issuances, and dataset exports.
- Sensitive reads (athlete profile views, audit log exports, support-elevated reads).
- **Redaction rule:** Audit logs never store raw passwords, session cookies, LAN tokens, installation bearer tokens, or raw video URLs with signatures.

---

## 7. Security Verification Requirements

Automated negative authorization tests (detailed in [External Site Test Plan](./EXTERNAL-SITE-TEST-PLAN.md) and [Annotation Test Plan](./ANNOTATION-TEST-PLAN.md)) must verify:
- Cross-tenant object access returns `403`/`404` across all match, team, athlete, and media endpoints.
- Direct URL/UUID guessing fails closed.
- Observer cannot `POST`/`PUT`/`PATCH`/`DELETE` match or org records.
- Statistician cannot publish or read unassigned matches.
- Remote tagger cannot fetch unassigned clips, other taggers' drafts, or any org/athlete PII endpoint.
- Expired or revoked invitations, sessions, installation tokens, and signed media URLs fail closed immediately.
