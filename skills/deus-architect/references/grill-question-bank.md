# Plan Mode Architectural & Editorial Grill-Me Question Bank

## Contents
1. [How to Run the Grill in Plan Mode](#1-how-to-run-the-grill-in-plan-mode)
2. [Domain 1 — Business Requirements & Commercial Truth](#2-domain-1--business-requirements--commercial-truth)
3. [Domain 2 — Identity, Trust & Authorization](#3-domain-2--identity-trust--authorization)
4. [Domain 3 — Data Ownership, ID Chains & No-Copy-Fields](#4-domain-3--data-ownership-id-chains--no-copy-fields)
5. [Domain 4 — State Machines, Races & Distributed Honesty](#5-domain-4--state-machines-races--distributed-honesty)
6. [Domain 5 — Coexistence, Migration & Reversibility](#6-domain-5--coexistence-migration--reversibility)
7. [Domain 6 — Document Architecture, Visuals & Tone](#7-domain-6--document-architecture-visuals--tone)
8. [Specification Freeze Checklist](#8-specification-freeze-checklist)

---

## 1. How to Run the Grill in Plan Mode

Delegate design-tree frontier mechanics to `grilling` and enforce these `deus-architect` rules on every round:

- **Verify live facts FIRST (Phase 0):** Never ask about environments, release dates, existing routes, repo behaviors, or owners that code, Jira, or Confluence already answer. Every question must be a genuine **decision, trade-off, or ownership call** built on verified facts.
- **Interactive Plan Mode delivery:** Let the unsettled design-tree frontier determine the number of rounds; present each frontier round via the interactive multiple-choice widget (`ask_question` / equivalent UI prompt) with the strongest recommendation first prefixed `(Recommended)` and genuinely distinct alternatives (never cosmetic rewordings of the same option). If a harness prompt widget caps questions per call (e.g., 3–5), split a larger frontier round cleanly across consecutive calls rather than dropping decisions or dumping a manual-typing wall.
- **Frontier discipline:** Ask only questions whose prerequisites are already settled. Recompute downstream questions after every round's answers.
- **Visual A/B mockups:** Whenever document layout, table structure, or diagram dialect is meaningfully open in Tier 3, render concrete A/B options via `html_preview` → `html_render` before locking the format.
- **Tier sizing:**
  - **Tier 1 (`0–5` Qs):** Quick review / recommendation / 1-pager. If verified facts suffice, send one compact propose-and-correct assumptions table instead of multi-round grilling.
  - **Tier 2 (`10–20` Qs):** ADR / Short Technical SD / Event Contract. Work frontier rounds across Domains 1–4 + flip conditions + Domain 6 shape until settled.
  - **Tier 3 (`20–50` Qs):** Flagship SD / Platform or Umbrella HLS / Migration / Multi-System Program. Work all 6 domains systematically across frontier-driven rounds until the frontier is empty. Hard gate before drafting.
- **Hard Stop:** Present the locked **Architecture & Document Specification** and wait for explicit approval before Phase 2/3 authoring.

---

## 2. Domain 1 — Business Requirements & Commercial Truth

Select applicable frontier questions after Phase 0 BRD Intake:

1. **Deletion-First challenge:** Which stated business requirements or edge-case exceptions can be simplified or deferred out of initial scope without breaking the core commercial loop?
2. **Current-state overlap:** Where does an existing capability already cover part of the request — do we extend it directly or justify a distinct path?
3. **Commercial models & pricing mechanics:** How is the product sold (prepaid vs postpaid vs self-paid), where does list vs negotiated price live, and at what exact lifecycle event does price lock?
4. **Zero-dollar, complimentary & exception rules:** How are `$0` orders, complimentary grants, partial upgrades, discounts, cancellations, retakes, and emergency deferrals handled commercially vs technically?
5. **Policy boundary ownership:** Which open rules belong strictly to Finance (invoicing, tax, credits, revenue recognition) or Legal/Privacy (disclaimers, consent, contract storage) — what working assumption do we lock now and which architectural branch flips if they answer differently?
6. **Human approval gates:** Which steps remain deliberate manual approval gates (and by which business persona), versus automated transitions?
7. **Entitlement & expiry policy:** What exact clock starts validity (approval vs activation vs purchase), what timezone defines cutoff (UTC vs local), and what happens at expiration?

---

## 3. Domain 2 — Identity, Trust & Authorization

1. **Actor & token-scheme isolation:** Which distinct human and machine actors touch this flow (customer, org manager, internal admin, service-to-service), and which token scheme authenticates each hop?
2. **Gateway vs owning API boundary:** What does the edge/API gateway validate and strip (spoofed identity headers, scopes, rate limits), and what business authorization stays inside the owning API?
3. **Pre-condition identity chain:** Must end users complete onboarding, domain verification, or data-sharing consent *before* rights/seats can be assigned (never assigning by raw email)?
4. **Untrusted client inputs:** Which URL parameters, cart fields, or frontend hints must be treated as untrusted and re-validated server-side before state mutation or checkout capture?
5. **Sensitive data minimization:** Which attributes (work emails, legal contracts, PII) must intentionally *not* be stored in a given system to shrink compliance blast radius?
6. **Fail-closed semantics:** On identity-provider timeout, missing required claim, or unrecognized caller origin, confirm exact fail-closed behavior and user-visible error path.
7. **Impersonation & multi-tenant guards:** Is staff impersonation blocked by default, and how do we prevent cross-organization or multi-org claim leakage?

---

## 4. Domain 3 — Data Ownership, ID Chains & No-Copy-Fields

1. **Decomposition topology:** Given blast radius (`<= 7` vs `>= 8` deeply modified systems), do we write a unified Flow-Driven SD or an Umbrella HLS + child Component/Consumer HLS tree?
2. **Single Source of Truth per entity:** For every domain object (Account, Agreement, Catalog SKU, Price, Entitlement/Seat, Order, Invoice, Eligibility), which exact system is the sole authoritative writer?
3. **Canonical identifier & casing chain:** Which system mints each cross-system ID, what is its exact case-sensitive wire format (prefixes, raw integers vs composite IDs), and where is each ID propagated?
4. **No-Copy-Fields check:** Where an integration tempts us to copy a field into another team's system for an easier query join, can we read it through an existing parent/reference link instead?
5. **Explicit Zero-Change boundaries:** Which neighboring systems sit on the runtime flow as `Zero change / pass-through only`, and have we verified in live code that they truly pass new metadata untouched?
6. **Read projection vs write store:** If reporting or search needs cross-system state, do we query an existing projection, add an async read projection, or call an owning API — and what is the acceptable freshness lag?

---

## 5. Domain 4 — State Machines, Races & Distributed Honesty

1. **Primary entity lifecycles:** What are the exact states, valid transitions, rejection loops, and terminal immutability boundaries for each core entity (e.g., Agreement + Entitlement/Seat)?
2. **Contended-state race conditions:** Where can two actors mutate the same record concurrently (e.g., user completing checkout while manager revokes a seat, or two carts claiming one entitlement), and what serialization lock (`PESSIMISTIC_WRITE`, unique constraint, optimistic version) resolves it?
3. **Idempotency & out-of-order delivery:** What is the exact idempotency key per webhook/event (`orderId`, `submissionRevision`, `(paymentId, invoiceNumber)`), and how do consumers handle duplicate replays and out-of-order cancellation/payment events?
4. **Transient retry vs terminal conflict:** Which downstream failures retry with backoff to DLQ, and which deterministic conflicts halt fan-out immediately, alert operations, and trigger compensation?
5. **Platform & ERP scale limits:** Where do synchronous timeouts, batch sizes, or ERP line limits (e.g., `> 100` items) force async chunking, rate limiting, or workload isolation between regular and bulk traffic?
6. **Reconciliation before irreversible finality:** What automated completeness check runs before expiration/settlement posting, who owns recovery, and how are late pre-cutoff completions reconciled?

---

## 6. Domain 5 — Coexistence, Migration & Reversibility

1. **Transition posture:** How do legacy and target systems coexist during rollout (positive origin classification via explicit metadata, never fragile prefixes/names), and why is big-bang cutover avoided?
2. **Zero-release cutover mechanics:** What is built once in code vs configured per tenant/cohort, and what is the exact forward switch sequence across systems?
3. **Drain & switch-back safety:** What `T_close` in-flight drain window precedes flipping downstream systems, what is the reverse switch-back order with positive readback, and what shared-tenant guard prevents rolling back one client from disrupting another?
4. **3-Axis rollback (for gateway/platform waves):** How do we independently roll back (1) Traffic, (2) Authoritative Data, and (3) Events/Projections?
5. **Kill-switch & canary exit gate:** What runtime feature flag disables the new path cleanly, and what quantitative canary SLO (volume, duration, zero-reconciliation-error bar) gates progression?
6. **Quantitative flip conditions:** For every major architectural choice (and every deferred capability), what exact measurable threshold reverses the decision?

---

## 7. Domain 6 — Document Architecture, Visuals & Tone

1. **Archetype & audience:** Which exact archetype(s) are we producing (`Pure Stakeholder SD`, `Short Tech SD`, `Platform/Umbrella HLS`, `ADR`, `1-Pager`, `Contract`, `Migration`, `Analysis`, `Review Comment`) and who makes decisions from it?
2. **Purity & coupled companion split:** Which concerns stay in this page versus offloading cleanly to Open Questions, Payload Contract, Solution Register, WBS, or Traceability Matrix?
3. **Visual portfolio plan:** Which views deserve code-first **Lucid PNG diagrams** (landscape, E2E flow, sequence), which belong as compact **ASCII/Unicode trees** (`<= 115` chars), which need **SVG timelines/charts**, and where does `<expand>` keep the first screen scannable?
4. **Depth & length target:** Confirm target section depth (matching the archetype budget) and which legacy/reference inventories collapse into an Appendix.
5. **Authoring & verification mode:** Confirm Docs-as-Code (`build_<slug>.py`) vs Markdown, target 3-family writing pipeline (`#1` vs `#2` vs Refactor Group 1/2), and whether coupled baseline pages must be synced in the same batch.

---

## 8. Specification Freeze Checklist

Before exiting Phase 1 and launching Phase 2/3 subagents, verify the locked Specification explicitly records:
- [ ] Document archetype, audience, target depth, and voice register;
- [ ] Decomposition topology (`Flow-Driven SD` vs `Umbrella + Component HLS`);
- [ ] Verified live-state facts vs working assumptions for any partial/open BRDs + exact flip branches;
- [ ] Per-system contract & delta map (including `Zero change` confirmations);
- [ ] All six hard invariants verified (Organisational-Fit, Zero-Trust/Fail-Closed, Distributed-Systems Honesty, Single-Owner SoT/Read-Over-Copy, Reversibility/Transition, Verified-Truth/Policy-Boundary);
- [ ] Visual plan (Lucid PNGs vs ASCII trees vs SVG charts) and coupled baseline sync list;
- [ ] Explicit user approval to proceed.
