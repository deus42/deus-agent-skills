# Multi-Stage Architecture Pipeline & Blind 5-Axis Quality Gate

## Contents
1. [Role-Based Multi-Family Separation](#1-role-based-multi-family-separation)
2. [Archetype-Driven Writing Chains](#2-archetype-driven-writing-chains)
3. [Zero-History Handoff Contract](#3-zero-history-handoff-contract)
4. [Blind 5-Axis Evaluation Rubric & Ship Gate](#4-blind-5-axis-evaluation-rubric--ship-gate)
5. [Follow-Up Edit Inertia, Lean Fan-Out & Context Rollover](#5-follow-up-edit-inertia-lean-fan-out--context-rollover)

---

## 1. Role-Based Multi-Family Separation

Never swap models mid-thread (breaks prompt caching and mixes reasoning contexts). Delegate each stage to a **fresh, zero-history session** using distinct model families whenever multiple providers are available (`Writer != Editor != Final Gate`):

| Role | What This Stage Optimizes For |
| --- | --- |
| **Coordinator / Layout Editor (Family A)** | Phase 0–1 discovery and Plan-Mode grill, Confluence layout/tables/chips/progressive disclosure, and calibrated blind 5-axis judging. |
| **Technical Rigor & Systems Auditor (Family B)** | Adversarial distributed-systems and security rigor: failure modes, trust boundaries, idempotency, concurrency/TOCTOU, rollback/drain, and factual technical precision. |
| **Prose Author & Anti-AI Voice Editor (Family C)** | Natural senior SA voice, tight narrative structure, Say-Everything-Once, and surgical Anti-AI polishing without over-drying. |

**Fallback when fewer than 3 families are available:** Pair 2 distinct families (`Author != Final Gate`, keeping `Editor != Final Gate`). If only 1 model family is available, still run every stage in a fresh zero-history session and label the final gate explicitly as a `same-family fallback` — never block unnecessarily and never fake cross-family independence.

---

## 2. Archetype-Driven Writing Chains

| Work Mode & Archetype | Stage 1 (Draft or Rigor Audit) | Stage 2 (Layout & Structure Editor) | Stage 3 (Final Gate) |
| --- | --- | --- | --- |
| **Greenfield — Distributed Systems / Security SD, HLS, ADR** | Family C drafts prose/generator from locked Spec | Family A edits layout, tables, chips, ASCII trees, progressive disclosure | Family B runs adversarial failure-mode, trust, idempotency, and rollback gate |
| **Greenfield — Contracts, Solution Analyses, Layout-First Specs** | Family B drafts crisp technical spec from locked Spec | Family C tightens technical narrative, trade-offs, and Say-Everything-Once | Family A runs final layout, scannability, and SA voice gate |
| **Refactor Existing Doc — Flagship (SD / HLS / ADR / Contract / Migration / Analysis)** | Family B runs **read-only** technical rigor audit | Family A integrates Stage 1 findings + layout, chips, collapsed inventories | Family C runs `deus-anti-ai-roast` Mode B (final voice & anti-over-drying apply) |
| **Refactor Existing Doc — Operational (Register / OQ / WBS / Matrix / Roadmap / 1-Pager)** | Family A restructures layout, tables, parity, and progressive disclosure | Family C runs final Anti-AI voice & tightening | *(2 stages sufficient)* |
| **Tier 1 Quick Review / Comment / Short Update** | Single pass — no multi-agent fan-out | — | Self-verify against `deus-voice` Deletion Test |

---

## 3. Zero-History Handoff Contract

Every Stage 1 / Stage 2 / Stage 3 / Blind Judge session starts **clean with zero parent chat history**. Pass ONLY:
1. The **Locked Specification** (from Phase 1) and an explicit short list of files to read;
2. Verified live facts, diffs, or contracts needed for that stage;
3. The **previous stage's raw output** (and for Stage 2 in Refactor Mode, Stage 1's read-only rigor findings).

**Never pass** the author's internal reasoning, previous self-scores, or `*_backup` files into Stage 3 or the Blind Judge.

### Compact Stage Brief Templates
- **Stage 1 Read-Only Rigor Audit (Refactor Flagship):** *"Audit `<file>` read-only against `<spec/live facts>`. Return ONLY P0–P2 technical findings with exact section/line and concrete failure scenario: auth/trust boundaries, idempotency, concurrency/TOCTOU, out-of-order events, partial failures, rollback/drain, quantitative flip conditions, and live-code discrepancies. Do not rewrite prose or touch layout."*
- **Stage 2 Layout Editor:** *"Apply `deus-architect` (`references/confluence-visual-system.md`) and `deus-voice` to `<file>`, integrating `<Stage 1 findings>`. Enforce first-screen discipline, full-width tables, UPPERCASE chips, Fabric-safe anchors, `<expand>` for deep inventories, and Say-Everything-Once. Preserve every technical invariant."*
- **Stage 3 Final Gate:** Invoke `deus-anti-ai-roast` Mode B (surgical high-confidence fixes only, preserving human SA rhythm and layout). Never over-dry prose into choppy imperative bullets.

---

## 4. Blind 5-Axis Evaluation Rubric & Ship Gate (Canonical Owner)

Always run the final blind gate strictly **AFTER** Phase 4 deterministic gates exit `0` (in Refactor Mode, an optional baseline score may also be taken before editing), using an **independent fresh read-only judge session** (different family from the final editor when available) that never reads `*_backup` files or author rationales:

| Axis | Weight | What the Blind Judge Scores (`1–10`) |
| --- | --- | --- |
| **Voice & Human SA Judgment** | `25%` | Decisive accountable stance, plain wording, consequence-first depth, zero consultant/AI sludge, zero over-drying. |
| **Layout & Scannability** | `25%` | Clean first screen, full-width compact tables, consistent UPPERCASE chips, appropriate ASCII trees/diagrams, collapsed secondary walls. |
| **Say-Everything-Once & Structure** | `20%` | Single home per rule/SoT, zero prose repeating tables, clean separation of Pure SD vs operational companion docs, Deletion Test passed. |
| **Technical & Architectural Rigor** | `20%` | All six hard invariants intact (`deus-architect` §3) + quantitative flip conditions where options trade off. |
| **Typography & XML Hygiene** | `10%` | US English consistency, Unicode operators (`→ ≤ ≥ ×`), zero backtick noise, zero meta-sentences, clean Fabric anchors & links. |

**Formula:** `Total = 0.25*Voice + 0.25*Layout + 0.20*SEO + 0.20*Rigor + 0.10*Typo`
- Calibration anchors: `7.0` = decent corporate doc · `8.5` = strong senior SA voice · `9.0+` = **SHIP** · `9.5+` = near-flawless.
- **Hard Ship Rule:** Score `>= 9.0/10` with zero open P0/P1 findings and exit `0` on all deterministic gates -> **SHIP** (park P2 items in backlog). Enforce the **2-round polish cap** (`deus-anti-rabbit-hole`).
- **Delivery Receipt:** Always report final `X/10` + `Path to 10/10` (`<missing gate> -> <action> -> <evidence>`).

---

## 5. Follow-Up Edit Inertia, Lean Fan-Out & Context Rollover

1. **Follow-Up Edit Inertia Rule:** Direct edits inside the parent coordinator thread stop strictly at typos/punctuation, `1–2` factual sentences (`<= ~80` words), or pure tabular metadata updates (status chips, dates, version numbers, issue keys). Any tone shift, rewritten section, or `> ~80`-word prose addition updates the locked Spec and re-runs the isolated 3-stage pipeline without dropping Stage 2 Editor.
2. **Lean Fan-Out Guardrail:**
   - Tier 1 reviews run single-pass (zero subagents).
   - Phase 0 live discovery uses at most `<= 3` read-only workers unless broader fan-out is approved.
   - Fix small P1 findings directly instead of launching extra delegate sessions.
3. **Context Rollover Hygiene:** Roll over long parent orchestrator threads every **1–2 heavy document batches** (`~30–35%` context fill) via a compact status checkpoint so parent-context accumulation does not dominate token cost.
4. **Pivot Rule:** After **2 failed fix loops** on any gate or review finding, stop patching symptoms and re-plan from root cause in a fresh session.
