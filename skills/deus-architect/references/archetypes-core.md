# Core Architectural Document Archetypes & Depth Matrix

## Contents
1. [Archetype Selector & Depth Budgets](#1-archetype-selector--depth-budgets)
2. [Pure Stakeholder Solution Design (SD)](#2-pure-stakeholder-solution-design-sd)
3. [Short Technical SD / Feature SD](#3-short-technical-sd--feature-sd)
4. [Platform / Umbrella HLS (Provider + Consumer Split)](#4-platform--umbrella-hls-provider--consumer-split)
5. [Architecture Decision Record (ADR) & Executive 1-Pager](#5-architecture-decision-record-adr--executive-1-pager)
6. [Payload & Event Contract](#6-payload--event-contract)
7. [Migration / Cutover Technical Design](#7-migration--cutover-technical-design)
8. [Solution Analysis & Architecture Review Comment](#8-solution-analysis--architecture-review-comment)

---

## 1. Archetype Selector & Depth Budgets

Select the smallest archetype that resolves the decision. Never force a monolithic HLS where an ADR or Short Tech SD communicates faster.

| Archetype | Typical Volume | Table Budget | Voice Register | Purity Guidance (Context-Aware) |
| --- | --- | --- | --- | --- |
| **Pure Stakeholder SD** | ~2,500–4,500 words | 2–5 compact tables (prose + vector PNG + ASCII trees) | Declarative target state | Solution delta only; zero dates, sprints, sign-off counters, ticket walls, or named individuals; link to OQ/Contract/WBS. |
| **Short Technical SD** | ~1,500–2,500 words | 5–7 compact tables (1 row/item, short phrases) | Concise technical | Includes schema/fields, quantitative flip condition, live issue links, separated 5-state epistemic blocks. |
| **Platform / Umbrella HLS** | ~350–550 lines (~3,000–5,500 words) | Compact comparison/trust/route matrices | Accountable owner (`must`/`will`) | Program-neutral for Foundation; `[Intent]`-first outline; allows auth/trust/rollback matrices + `§5 Risks/Assumptions/OQ`; zero calendar dates, Document Control, Change Log, or `TBD`. |
| **ADR** | ~800–1,500 words (collapse deep `file:line` appendices) | 2–4 compact tables | First-person SA opinion | Decision-focused (not full impl spec); mandatory quantitative flip conditions + 5-state epistemic separation. |
| **Executive 1-Pager** | Strictly 1 A4 landscape page | 1 side-by-side Option A vs B matrix | Plain executive prose | Zero status/date banners, zero internal ADR/ticket links, zero policy/profile jargon, zero reader names. |
| **Payload & Event Contract** | ~1,500–2,500 words | 2–3 tables + exact JSON blocks | Declarative wire spec | Canonical exact-case keys, delivery/idempotency/error panel, sync calls table (caller, target, auth, timeout, fail-closed). |
| **Migration / Cutover Tech Design** | ~2,500–5,000 words (heavy collapse) | Compact wave/switch tables + Gantt SVG | Operational technical | Separates Technical Design from Ops Plan; zero-release mechanics, `T_close` drain, forward switch vs switch-back + shared-tenant guard. |
| **Solution Analysis** | ~2,500–4,500 words (AS-IS/TO-BE collapsed) | Readiness + merged capability tables | Evidence-led SA | Live readiness chart, inline open-issue cap (`<= 4`), collapsed deep AS-IS/TO-BE sections & ticket inventory. |
| **Architecture Review Comment** | 4–8 short paragraphs | 0–1 compact table only if needed | First-person constructive SA | Balanced opening, preferred option + org-fit gate, alternative + flip condition, explicit flow line, 1-sentence component justifications, deferred path. |

**One-Screen Compression Rule:** Whenever a prose subsection exceeds ~1 screen and turns into an enumeration, compress it into a 2–5 column table (one row per item, short phrases — never per-system option matrices under every gap) or move secondary inventories into `<expand>` with explicit item counts. Always finish with the **Deletion Test** (`deus-voice`).

---

## 2. Pure Stakeholder Solution Design (SD)

Use when presenting a single E2E commercial or user capability delta (`<= 7` systems) to stakeholders and an architecture review board.

### Canonical Skeleton
1. **First Screen:** 1-line UPPERCASE chip strip (`V0.X`, `<DOMAIN>`) → concise `info` Solution Delta & Companion Links callout (`<= 5` lines) → H1–H2 TOC macro.
2. **1. Overview:**
   - `1.1 Summary` (compact 4–5 row overview table: problem, core change, affected systems, key boundaries).
   - `1.2 Core Decisions` (one short single-line bullet list summarizing key requirements and architectural choices, linked once to Business Requirements — zero In/Out scope grids or `ASSUMPTION`/`DEFERRED` chip tables).
   - `1.3 Terminology` (resolve overloaded business vs technical terms, e.g., `Agreement != legal contract`).
3. **2. Overall Solution Design:**
   - `2.1 Systems and Integrations` (vector PNG landscape diagram — Lucid or SVG — with concrete system names and exact verb/payload arrow labels).
   - `2.2 Entities and Identifier Chain` (ASCII/Unicode hierarchy tree + directional Keys diagram — **Single Source of Truth lives ONCE here**).
   - `2.3 End-to-End Flow` (vector sequence/flow PNG + compact Manual Gates table if human gates exist + Identity/Onboarding chain ASCII tree + numbered `<ol>` walkthrough).
   - `2.4 Lifecycle and State Transitions` (ASCII/Unicode state-flow visual — never a prose table — plus explicit rejection/immutability/finality rules).
4. **3. System Responsibilities (Delta Only):**
   - One subsection per touched system (`3.1..3.N`). Each covers strictly: (a) inbound/outbound contracts & server-side validation, (b) domain rules/invariants & delta-only changes (or explicit `Zero change / pass-through only`). Inline lightweight ASCII trees or focused Lucid diagrams where structure is complex.
5. **4. Security and Non-Functional Requirements:**
   - `4.1 Auth, Trust Boundaries and Data Privacy` (token isolation, zero unnecessary sensitive storage, fail-closed checks).
   - `4.2 Scale, Concurrency, Reconciliation and Kill-Switch` (serialization locks, async chunking thresholds, reconciliation before finality, runtime kill-switch/rollback).
6. **5. Appendix (Collapsed `<expand>`):** Companion reference links (Business Requirements, Payload Contract, Open Questions, ADRs) and supplemental background.

### What to Keep Out of a Pure SD (Move to Coupled Docs)
- Release/go-live/review/freeze dates, sprint numbers, rollout calendars, UAT schedules → **WBS / Roadmap**.
- Sign-off counters (`0/3`), `OVERDUE` banners, open-question gap walls → **Open Questions / Solution Register**.
- Named individuals, project roles/presenters, internal working codes, ticket walls → **Register / WBS / Jira**.
- Raw JSON payload schemas → **Payload & Event Contract** (linked once).
- In-flight infrastructure plumbing already live and unchanged unless it directly governs the capability boundary.

---

## 3. Short Technical SD / Feature SD

Use for bounded capabilities (e.g., reporting projections, single-service integrations, internal tools) read primarily by engineering and tech leads.

### Canonical Skeleton
1. **First Screen:** 1-row metadata table (Status, Owner class, Target release/phase) + 5-bullet `In short` `info` panel + 1-line jump strip (`ac:anchor` before headings).
2. **1. How It Works:** 1 Lucid architecture PNG + numbered flow steps + Architecture Decision & **Quantitative Flip Condition** + explicit guardrails (e.g., out-of-order event handling, read-time consent on fallback, freshness vs retention).
3. **2. Data Model & Fields:** Row model + visible core fields table (typically 15–25 core fields) + collapsed `<expand>` for system/audit metadata fields + allowed enum values. Verify field paths against live source/schema parity.
4. **3. Gaps, Scope & Open Decisions:** Compact 1-row-per-gap table (`Gap | Missing | Decision | Alternative (1 line) | Work Item`), explicit `Out of Scope`, and cleanly separated `Known / Assumed / Open / Deferred` blocks.
5. **4. Non-Functional Requirements:** Throughput, latency, retention, fallback behavior, security/auth boundary.
6. **5. Risks:** Compact risk → impact → mitigation table.
7. **6. Work Items:** Live issue tracker keys with status badges (inline cap `<= 4` open per group; full list collapsed).

---

## 4. Platform / Umbrella HLS (Provider + Consumer Split)

Use when defining a shared organizational platform (API gateway, identity layer, data mesh) OR coordinating `>= 8` deeply modified systems across multiple delivery teams (**Adaptive Topology Rule**).

### Structure-First `[Intent]` Workflow
Before drafting prose, build the complete 5-section outline where every section opens with a concise `[Intent]` note (`Direction`, `Evidence boundary`, `Open decisions`, `Guardrail`). Approve the outline, then replace `[Intent]` notes with final prose section by section.

### Provider vs Consumer Split Law
- **Foundation / Provider HLS:** Strictly **program-neutral** — zero leakage of a single consuming initiative, WBS, or SOW. Defines lane/routing model, trust flow, **Identity Pattern Catalog**, **Backend Trust Matrix**, **Negative Auth Test Matrix**, legacy-gateway policy disposition, and declarative config promotion.
- **Consumer / Umbrella HLS:** References the Foundation HLS without restating it; defines Current → Coexistence → Target transition (why big-bang is avoided), Route/Workstream Matrix, one fully worked end-to-end packet/example, **4-state dependency gates** (`Pass | Conditional | Blocked | Not applicable`), **3-axis rollback** (`Traffic` / `Data` / `Event & Projection repair`), and acts as an index into child Component HLS pages.

### Canonical 5-Section HLS Skeleton
1. **1. Introduction:** Systems in scope, Business Goals, Phase Boundary, Transition Model (Current / Target / Coexistence), High-level Risks, Assumptions, Limitations, Out of Scope.
2. **2. Requirements:** Separated Business, Functional, Finance/Compliance (owned by respective teams), and Integration requirements.
3. **3. Non-Functional Requirements:** Only design-relevant reliability, scale, security, observability, and operational bounds.
4. **4. Proposed Solution:** `4.1 Solution Architecture` + core diagrams + Provider/Consumer matrices or child Component HLS index + worked E2E flow.
5. **5. Risks, Assumptions, and Open Questions:** Separated epistemic blocks with owner classes (zero named individuals, zero `TBD` placeholders, zero `Document Control` / `Change Log` bloat).

---

## 5. Architecture Decision Record (ADR) & Executive 1-Pager

### ADR Skeleton (Decision-Focused, Never an Impl Spec)
1. **First Screen:** UPPERCASE status chip (`PROPOSED`, `ACCEPTED`, `ACCEPTED (CONDITIONAL — <cutoff/blocker>)`, `SUPERSEDED`) + Decision `info` callout (`<= 5` lines) + 1-line jump strip.
2. **Context & Decision Drivers:** Concrete problem, verified live baseline, and forces constraining the choice.
3. **Decision & Quantitative Flip Conditions:** Exact decision plus measurable thresholds that reverse it (volume, conflict rate, latency, canary SLO, policy outcome).
4. **Options Considered:** Compact comparison table (`SELECTED` / `RECOMMENDED` / `REJECTED` / `SUPERSEDED`) showing consequences, blast radius, reversibility, and why alternatives lost.
5. **Target Design & Diagram:** 1 focused Lucid PNG + concise flow mechanics.
6. **System Changes, Security Controls & Rollback:** Exact trust/auth checks, concurrency/TOCTOU guards, drain/rollback mechanics. For code-verified decommission ADRs, collapse class/`file:line` inventories into `<expand>`.
7. **Consequences, Trade-offs & 5-State Epistemic Boundaries:** Strictly separate `Known / Verified` · `Assumed` · `Open` · `Deferred` · `Out of Scope`.
8. **Validation, Canary Gates & Follow-Up Work Items:** Live issue links + concrete exit criteria.

### Executive 1-Pager (Option A vs Option B)
Strictly **1 A4 landscape page** (both Confluence child page at `1380px` and PDF):
- Plain-language **How It Works Today** (short numbered steps; zero internal policy/profile names).
- **Option A vs Option B** side-by-side table: how it works, pros, cons, blast radius, reversibility.
- **Recommendation + One "How to Choose" Line** naming the exact flip condition.
- **Zero** status/date/PDF banners, zero reader names, zero internal ADR or ticket links.

---

## 6. Payload & Event Contract

Use whenever two or more systems exchange HTTP payloads or async events and field casing, error semantics, or idempotency must lock before build.

### Canonical Skeleton
1. **First Screen:** Status/version chips + Contract Lock `info` panel + 1-line jump strip.
2. **1. Canonical Field Names & Casing:** Table (`Field / Key | Exact Case | Owner / Minter | Status (LOCKED / VERIFY / OPEN) | Notes`). Never leave case sensitivity implicit.
3. **2. Payloads & Events:**
   - Top `note` panel stating global delivery semantics (at-least-once, idempotency key, ordering guarantees, retry/DLQ vs terminal conflict rules).
   - `2.1..2.N` Exact `lang="json"` payload blocks with minimal field semantics (no duplicated prose walls).
   - `2.X Synchronous Calls Table`: `Caller | Target | Route / Method | Auth Scheme | Timeout | Fail-Closed Behavior`.
4. **3. Open Contract Items & Deferred Extensions:** Short list of items still requiring alignment before freeze + explicitly deferred fields.

---

## 7. Migration / Cutover Technical Design

Explicitly separate **Technical Design** (mechanics, scripts, cutover sequences, rollback) from **Operations Plan** (runbooks, staffing, comms).

### Canonical Skeleton
1. **First Screen:** Verdict `note` panel (readiness + active blockers) + TOC.
2. **1. Summary & Timeline:** Deterministic SVG→2× PNG timeline + compact milestone summary.
3. **2. Scope & Pilot Criteria:** Included/excluded cohorts, pilot exit gate.
4. **3. Operations Mapping:** Link to Ops Plan + crisp boundary of what engineering builds vs ops runs.
5. **4. Zero-Release Mechanics:** Split strictly into `Build Once` · `Per-Tenant/Per-Client Config` · `Lifecycle States`.
6. **5. Technical Design:** Data load/seed → **Forward Switch** (exact system order + `T_close` in-flight drain window) → **Switch-Back & 3-Axis Rollback** (reverse order + positive readback verification at every hop + **shared-tenant guard** so rolling back one tenant never breaks co-tenants + explicit 3-axis recovery across **Traffic**, **Authoritative Data**, and **Events/Projections** per `references/system-playbooks.md` §4 Class 5) → **Legacy Retire Preconditions** (zero-traffic window + dependency verification).
7. **6. Testing & Rehearsal:** E2E drills, environment parity, staging rehearsal criteria.
8. **7. Gaps, Assumptions, Deferred & Collapsed Ticket Inventory:** Active Wave 1 items visible; full epic/backlog inventories inside `<expand>`.
9. **8. Open Decisions & Proposed Actions:** Decision table + actionable next items.

---

## 8. Solution Analysis & Architecture Review Comment

### Solution Analysis
Use to synthesize current state vs target state and delivery readiness across a live program:
- Verdict `note` panel + TOC → **1. Solution in Brief** → **2. Readiness** (SVG readiness chart + table with `<= 4` inline open issues per row + collapsed full inventory) → **3. AS-IS** (core visible, deep subsystems collapsed) → **4. TO-BE** (target diagram + merged model/capability table + delivery/race guardrails `info` panel; deep subsections collapsed) → **5. Active Risks, Open Decisions, Assumptions & Deferred** → **6. Related Documents**.

### Architecture Review Comment (4–8 Short Paragraphs)
1. Balanced opening (*"The overall direction looks reasonable."*).
2. Preferred option + **Organisational-Fit Gate** (why existing approved platform fits, or exact gap justifying a new component).
3. Valid alternative + exact **flip condition** under which the alternative wins.
4. Explicit end-to-end flow line (`Caller -> Gateway -> API -> Queue -> Worker -> Store`) whenever async, bulk, migration, or deferred retrieval exists.
5. **One-sentence component justification** for every proposed component (recommend deleting weak ones).
6. Current vs deferred scope (*"The implementation can remain deferred, but the path should be shown now."*).
7. Only the reliability, scale, security, and ops safeguards that affect the decision.
8. One crisp closing sentence summarizing direction and component roles.
