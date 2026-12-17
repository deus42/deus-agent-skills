# System Decomposition Playbooks, BRD Intake & Gap Analysis

## Contents
1. [4-Step BRD Intake Gate](#1-4-step-brd-intake-gate)
2. [Working Design on Partial or Conflicting BRDs](#2-working-design-on-partial-or-conflicting-brds)
3. [Per-System Decomposition Anatomy & Adaptive Topology](#3-per-system-decomposition-anatomy--adaptive-topology)
4. [Six Universal System Playbooks](#4-six-universal-system-playbooks)
5. [Live Verification Hierarchy](#5-live-verification-hierarchy)
6. [Phase-Sensitive Gap Definition & Analysis](#6-phase-sensitive-gap-definition--analysis)
7. [Issue Tracker Guardrails & Multi-Owner Publish Safety](#7-issue-tracker-guardrails--multi-owner-publish-safety)

---

## 1. 4-Step BRD Intake Gate

Run all four steps **before** designing system changes or drafting an outline:

1. **Deletion-First Requirement Challenge:** For every business requirement, ask: *Can this requirement, manual step, or custom exception be deleted or simplified before building software?* Push back on over-engineered policy twists with clear cost/complexity trade-offs.
2. **Current-State Reality Check:** Verify against live code and contracts whether the literal requirement is *already satisfied* by existing production behavior or an adjacent commercial model. Never propose the status quo as a new architecture option.
3. **Domain Ownership Partition:** Split every input cleanly into:
   - **Business Rules** (product/commercial behavior owned by Product/Business);
   - **Finance & Accounting Rules** (invoicing, revenue recognition, tax, credits, settlement — owned by Finance, never invented by SA);
   - **Legal / Privacy / Compliance Rules** (consent, disclaimers, data retention, contract terms — owned by Legal, never guessed by SA);
   - **System / Technical Assumptions** (SA-owned mechanics that can be proposed and confirmed).
4. **Conflict & Ambiguity Surface:** List contradicting BRDs, unapproved exceptions (`$0` pricing, complimentary grants, cancellations, refunds, partial redemptions, retroactive changes), and missing policy rules *before* decomposing systems so they feed directly into the Plan Mode Grill-Me.

---

## 2. Working Design on Partial or Conflicting BRDs

Enterprise requirements are rarely 100% signed off before architecture begins. Do **not** block design waiting for perfection:

- Lock a coherent **Working Design** based on the strongest verified direction.
- Route every open, partial, or conflicting BRD to the canonical companion **Open Questions** page (with an assertive SA proposal in every row by default) and link to that canonical row from technical docs or separated epistemic blocks so open BRDs never live solely in an isolated technical page.
- Explicitly name the **exact architectural branch that flips** if an open BRD reverses (e.g., *"If Finance requires per-seat revenue recognition on redemption rather than invoice issuance, Event X adds field Y and ERP workflow Z replaces the batch schedule"*).
- Never disguise an unconfirmed Finance or Legal rule as a settled technical invariant.

---

## 3. Per-System Decomposition Anatomy & Adaptive Topology

### Adaptive Document Topology
- **Single E2E flow or delta across `<= 7` touched systems** → **Unified Flow-Driven SD:** Landscape → Domain Entities & Canonical ID Chain → End-to-End Flows & Lifecycle State Machines → Per-System Delta Blocks → Security & Cross-Cutting NFRs.
- **Broad platform foundation or `>= 8` deeply modified systems across independent delivery teams** → **Umbrella HLS + Child Component/Consumer HLS pages:** Umbrella owns business goals, integration landscape, workstream boundaries, and shared contracts; each child page owns its system's deep mechanics without bloating the top doc.

### Mandatory Per-System Subsection Anatomy (`§3 System Responsibilities`)
Follow **Say Everything Once**. Inside each touched system's subsection, cover strictly **two mandatory items**:
1. **Inbound & Outbound Contracts:** Exact sync/async interfaces, payload/event direction, authentication/authorization boundary, untrusted-hint rejection, and server-side validation performed at entry.
2. **Domain Rules, Invariants & Delta-Only Scope:** What rules this system guarantees, what authority it explicitly delegates to neighboring systems, and precisely what changes for this initiative. If a system sits on the path without schema or logic changes, state **`Zero change / pass-through only`** explicitly rather than omitting it or padding fluff.

**Where adjacent concerns live (once, never repeated in every `§3.x`):**
- Canonical entity hierarchy, single-owner Source of Truth (SoT), and exact-case ID minting → **once** in `§2` (Entities & Identifier Chain).
- Concurrency locks, chunking thresholds, reconciliation loops, kill-switches, and cross-system scale bounds → **once** in `§4` (Security & NFRs), citing platform limits only when they shape a system's own rule.

### Enforced Boundary & Strong Decomposition Practices
- **Single-Owner SoT & No Copying Fields (Hard Invariant #4):** Every domain entity and canonical ID has one authoritative writer; before proposing to copy or write a field in another team's system, grep its usages across their repository. Prefer reading data where it lives through an existing relational/reference link; if record semantics would change, raise it as a question to the owning team lead rather than prescribing a mutation.
- **Behavior-First, Not Org-Chart-First:** Describe who receives the request, what rules run, which store mutates, what downstream API/event fires, and what the caller observes across `Current → Coexistence → Target`.
- **Dedicated-Domain Costing:** Price new cloud/platform capabilities as a dedicated domain (own compute node group + own database cluster) rather than an artificial incremental slice; include shared platform services only when the new workload forces a capacity extension.

---

## 4. Six Universal System Playbooks

Apply the matching system-class checklist whenever that class appears in a design. If a local work overlay is present, layer its concrete system passports on top.

### Class 1: API Gateway, Edge & Identity / Auth
- **Hard invariants:** Separate customer, workforce/admin, and M2M service token schemes completely (fail closed on cross-scheme use). Gateway admits; owning API performs final business authorization.
- **Edge & spoofing checks:** Strip inbound spoofed identity headers (`X-User-Id`, actor/effective identity) at the gateway; bind canonical identity strictly from verified token claims; never trust URL query parameters as authorization proof.
- **Browser & internal lanes:** Prefer gateway-owned OIDC Auth Code + PKCE with HttpOnly session cookies over browser-held JWT state; keep private service-to-service lanes off public edge proxies (no hairpinning through external CDN/WAF).
- **Required HLS tables (for platform/gateway designs):** Identity Pattern Catalog · Backend Trust Matrix · Negative Auth Test Matrix · Legacy Gateway Policy Disposition.

### Class 2: ERP, Billing & Finance Systems
- **Authority & record semantics:** ERP owns financial documents (Sales Orders, Invoices, Credit Memos, Payments, RevRec schedules) and authoritative approval/expiration timestamps. Never hijack a commerce reference field on a non-commerce transaction without checking downstream finance scripts and audit reports.
- **Governance & scale limits:** Watch ERP script governance limits, synchronous API timeouts, and max line-item thresholds (e.g., `> 100` lines/seats); design async chunked creation/posting and explicit monotonic revision/idempotency keys (`submissionRevision`, `(paymentId, invoiceNumber)` ledger) for out-of-order financial events.
- **Irreversibility:** Require automated completeness/reconciliation verification with a named recovery owner **before** running irreversible expiration, forfeiture, or revenue posting jobs.

### Class 3: E-Commerce, Checkout & Product Catalog
- **Catalog vs negotiated price split:** Catalog owns taxonomy, base SKUs, variants, and fulfillment mappings — **never** customer-specific negotiated pricing or commercial agreements.
- **Checkout & `$0` / prepaid carts:** Specify exact cart-metafield namespace, visibility scope, and exact-case keys. Classify order origin positively via dedicated metadata (`source`, `discountType`) — **never** by fragile promo names or voucher prefixes. Guard against mid-checkout races (item-scoped paid upgrades, two-cart collisions, server-side re-validation before capture).
- **Compliance surfaces:** Confirm whether checkout disclaimers or consent banners trigger by cart origin/discount type and whether prior onboarding consent covers them.

### Class 4: Event Backbone & Async Integration Mesh
- **Delivery honesty:** At-least-once delivery only. Document exact event names (retiring obsolete names explicitly), partitioning/ordering assumptions, and consumer idempotency keys.
- **Step-checkpointed fan-out:** When an orchestrator validates state against System A before fanning out to Systems B and C, require an explicit outcome enum (`ACCEPTED | REPLAYED_ACCEPTED | TERMINAL_CONFLICT`) so replays succeed safely and deterministic conflicts halt fan-out instead of looping.
- **Error taxonomy:** Separate transient errors (5xx/timeout → exponential retry → DLQ → replay runbook with alert coverage) from deterministic conflicts (4xx/schema/state conflict → halt → ops alert → explicit compensation).

### Class 5: Legacy Core & Strangler Fig / Coexistence
- **Sole authority rule:** Do not duplicate complex legacy eligibility, fulfillment, or entitlement engines in a new portal; integrate through narrow pass-through contracts until full domain cutover.
- **Coexistence & cutover mechanics:** Define `Current → Coexistence → Target` explicitly. Separate `Build once` vs `Per-tenant config` vs `Lifecycle states`. Specify positive origin classification (how legacy vs new traffic is distinguished), `T_close` in-flight drain windows, reverse-order switch-back with positive readback + shared-tenant guard, and legacy retire preconditions.
- **3-Axis Rollback:** Every cutover wave specifies independent recovery for (1) **Traffic** (routing revert), (2) **Data** (authoritative write-store consistency), and (3) **Events / Projections** (DLQ replay + read-store repair).

### Class 6: Read Projections, Data Stores & Reporting
- **Projection honesty:** Label a read projection explicitly as a projection — never treat it as transactional SoT. Conversely, if a store IS the authoritative write store, never call it a "projection", "snapshot", or "replica".
- **Consistency & fallback:** Specify refresh cadence vs retention/fallback window, out-of-order cancellation/deferral persistence, omission preservation (do not wipe omitted child lines on partial updates), and read-time consent/authorization checks even on cached fallbacks.
- **Schema parity:** Verify every projected field path against live source schemas/APIs; mark absent fields `Missing` rather than inventing persistence.

---

## 5. Live Verification Hierarchy

Verify facts top-down before recommending options, estimating effort, or publishing updates:

1. **Live Source Code & Infrastructure** (default branch `origin/main`, Terraform/IaC, OpenAPI/Swagger specs, identity policy XML, DB migrations).
2. **Live Issue Tracker** (current descriptions, acceptance criteria, statuses, comments — checking text search, not just a single affects/component field).
3. **Live Wiki / Confluence** (check exact title variants and parent/ancestor chain so a child Component HLS is never confused with an Umbrella HLS).
4. **Cached Catalogs / Generated Indexes** (mark cache misses explicitly as `not in cache`; never guess).
5. **Local Notes & Meeting Recaps** (lowest precedence — live code or post-meeting tickets override older meeting readings).

---

## 6. Phase-Sensitive Gap Definition & Analysis

### Pre-Approval / Pre-Design-Review Phase (Before TAG / Freeze)
A missing issue-tracker ticket is **NOT a gap** (process: design → architecture approval → create tickets for approved scope). Only five gap kinds are valid:
- `not decided` — open business, policy, or architectural choice;
- `Jira lags` (or `tracker lags`) — an **existing** ticket contradicts a settled decision;
- `Confluence lags` (or `doc lags`) — an **existing** page contradicts a settled decision;
- `code differs` — **existing** code on the default branch contradicts a settled decision;
- `not checked` — live behavior or dependency not yet verified.

### Post-Approval / Active Delivery Phase (After TAG / Freeze)
Once scope is frozen and delivery is active, missing tickets for approved build scope may be tracked separately under an explicit **`delivery-gap`** label so design conflicts and backlog hygiene remain distinct.

### Gap Row Discipline
- Open every gap row decision-first: **`Decided (ROW-ID): ...`** or **`Not decided (ROW-ID): ...`**, followed by what code, docs, or tickets still miss.
- Before adding a gap, check live code and register status; drop rows already closed in code and merge duplicate work.

---

## 7. Issue Tracker Guardrails & Multi-Owner Publish Safety

### Three Hard Issue-Tracker Guardrails
1. **Delta Comments, Never Silent Description Overwrites:** Post updates to existing tickets as concise delta comments formatted as bullets: `**[KEY](url)**: <exact delta>. *Why:* <2–3 words>`. Edit a ticket's description only when the user explicitly requests it.
2. **Zero Invented AC / NFRs:** Never hallucinate acceptance criteria, alerts, metrics, or runbooks from generic "best practice". Every line written to a ticket must trace to a decided spec, meeting decision, or code fact; unsourced gaps become questions for the user.
3. **Live Status Badges & Inline Cap:** In technical designs, ADRs, migrations, and analyses, fetch current issue statuses live via JQL/API at build time. Display at most `~4` open issue links inline per table row and fold full ticket inventories into `<expand>`. Never wrap issue links in `<code>`.

### Four-Step Publish Safety Gate (Confluence & Diagrams)
1. **Backup First:** Copy any generator script or data file to `*_backup.*` before editing.
2. **Respect Page Ownership:** Never directly edit Confluence pages owned by other people or teams — post focused comments instead.
3. **Inline-Comment Lock:** Block `--publish` whenever open inline comments exist on the target page (process answers into source data and resolve or preserve inline markers first so rebuilds never wipe reviewer threads).
4. **Explicit User OK:** Always get explicit user approval before remote Confluence publication, page moves, or diagram creates/edits/shares. (Read-only PNG export of a user-shared diagram requires no confirmation.)
