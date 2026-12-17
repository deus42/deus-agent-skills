# Multi-Agent Architecture Pipeline, Routing & Blind Quality Gate

## Contents
1. [3-Subscription Provider Lock & Availability](#1-3-subscription-provider-lock--availability)
2. [Archetype-Driven 3-Family Writing Pipelines](#2-archetype-driven-3-family-writing-pipelines)
3. [6-Phase Subagent Role Map & Zero-History Handoffs](#3-6-phase-subagent-role-map--zero-history-handoffs)
4. [Blind 5-Axis Evaluation Rubric & Ship Gate](#4-blind-5-axis-evaluation-rubric--ship-gate)
5. [Follow-Up Edit Inertia, Lean Fan-Out & Rollover Rules](#5-follow-up-edit-inertia-lean-fan-out--rollover-rules)

---

## 1. 3-Subscription Provider Lock & Availability

Never swap models inside an active thread (breaks prompt caching and pollutes reasoning). Delegate each stage to a fresh zero-history child thread (`delegate_task` in T3 Code; isolated subagent elsewhere) pinned to its designated provider:

| Model Family | Mandatory Provider Subscription | Primary Architectural Role |
| --- | --- | --- |
| **Claude (`Opus 5.5`, `Sonnet 5.5`)** | Claude subscription (`claudeAgent` only — never via Cursor) | `Opus 5.5 (xhigh)` for flagship drafting, surgical editing (`P2`), and Anti-AI voice (standalone 1-pass Anti-AI may use `high` at `-43%` fresh tokens); delegate any bilingual EN→UA routing exclusively to `deus-voice`. |
| **GPT (`GPT-6.3 Astra`)** | Personal OpenAI Codex subscription (`codex`) | `GPT-6.3 Astra (xhigh)` for adversarial distributed-systems/security rigor, failure modes, idempotency, rollback, and factual technical drafting. |
| **Gemini (`Gemini 4 Neon`)** | Cursor / Antigravity (`1M` context) | `Gemini 4 Neon (xhigh)` for Phase 0–1 discovery/Plan Mode Grill, Confluence Layout & table editing (**Confluence Layout Law**), and calibrated blind 5-axis judging. |

### Codex availability
If `codex / gpt-6.3-astra` at `xhigh` is unavailable or unverified, stop and report the blocked stage. Do not substitute another model, merge roles, or skip a gate.

Keep three distinct families for high-stakes specs and `Gemini 4 Neon (xhigh)` in the Confluence Layout Editor slot.

---

## 2. Archetype-Driven 3-Family Writing Pipelines

Flagship architecture specs use three distinct families (`W != E != A`).

| Work Mode & Archetype | Stage 1 (Writer / Audit) | Stage 2 (Confluence Editor) | Stage 3 (Final Gate) |
| --- | --- | --- | --- |
| **Greenfield — Distributed Systems / Security SD, HLS, ADR (`#1` Rigor · `P3` `9.07`)** | `Opus 5.5 (xhigh)` drafts prose/generator from locked Spec | `Gemini 4 Neon (xhigh)` edits Confluence layout, tables, chips, ASCII trees, progressive disclosure | `GPT-6.3 Astra (xhigh)` adversarial failure-mode, trust, idempotency & rollback gate (`9.27` Rigor, `9.37` Mermaid) |
| **Greenfield — Contracts, Solution Analyses, Layout-First Specs (`#2` Layout & Voice · `P2` `8.96`)** | `GPT-6.3 Astra (xhigh)` drafts crisp technical spec from locked Spec | `Opus 5.5 (xhigh)` tightens technical narrative, trade-offs & Say-Everything-Once | `Gemini 4 Neon (xhigh)` final Confluence layout, scannability & SA voice gate (`9.10` Layout, `8.93` Voice) |
| **Refactor Existing Doc — Group 1 (Flagship SD / HLS / ADR / Contract / Migration / Analysis)** | `GPT-6.3 Astra (xhigh)` **read-only** technical rigor audit | `Gemini 4 Neon (xhigh)` weaves Stage 1 findings + Era 5 layout, chips, collapse walls | `Opus 5.5 (xhigh)` Stage 3 Mode B Anti-AI voice & anti-over-drying final apply |
| **Refactor Existing Doc — Group 2 (Operational: Register / OQ / WBS / Matrix / Roadmap / 1-Pager)** | `Gemini 4 Neon (xhigh)` restructures layout, tables, parity & progressive disclosure | `Opus 5.5 (xhigh)` final Anti-AI voice & tightening | *(2-stage sufficient; no distributed-systems failure loops)* |
| **Tier 1 Quick Review / Comment / Short Update** | Single pass (`Opus 5.5 xhigh` or `Neon xhigh` for tables) — no multi-agent fan-out | — | Self-verify against `deus-voice` Deletion Test |

---

## 3. 6-Phase Subagent Role Map & Zero-History Handoffs

```text
Phase 0 (Live Discovery)        ──► Coordinator Neon (xhigh) + <=3 read-only fact subagents
Phase 1 (BRD Intake & Grill)    ──► Coordinator Neon (xhigh) in Plan Mode (ask_question + html_preview) -> Locked Spec
Phase 2 (Visuals & Diagrams)    ──► Lucid MCP / deus-drawing (.py -> bbox audit -> PNG eye check) + ASCII trees
Phase 3 (3-Stage Writing)       ──► Isolated zero-history delegate_task chain (W != E != A)
Phase 4 (Deterministic Gates)   ──► validate_confluence_xml.py + verify_*_alignment.py + PDF preview (must exit 0)
Phase 5 (Blind Judge & Publish) ──► Fresh read-only Neon (xhigh) 5-axis judge (>=9.0/10, <=2 rounds) -> User OK -> Publish + Readback
```

### Zero-History Handoff Contract (Mandatory)
Every Stage 1 / Stage 2 / Stage 3 / Blind Judge child session starts **clean with zero parent chat history**. Pass ONLY:
1. The **Locked Specification** (from Phase 1) and explicit short file read list;
2. Verified live facts/diffs/contracts needed for that stage;
3. The **previous stage's raw output** (and for Stage 2 in Refactor Mode, Stage 1's read-only rigor findings).

**Never pass** the author's internal reasoning, previous self-scores, or `*_backup` files into Stage 3 or the Blind Judge.

### Compact Stage Brief Templates
- **Stage 1 Read-Only Rigor Audit (`GPT-6.3 Astra xhigh`, Refactor Group 1):** *"Audit `<file>` read-only against `<spec/live facts>`. Return ONLY P0–P2 technical findings with exact section/line and concrete failure scenario: auth/trust boundaries, idempotency, concurrency/TOCTOU, out-of-order events, partial failures, rollback/drain, quantitative flip conditions, and live-code discrepancies. Do not rewrite prose or touch layout."*
- **Stage 2 Confluence Layout Editor (`Gemini 4 Neon xhigh`):** *"Apply `deus-architect` (`references/confluence-visual-system.md`) and `deus-voice` to `<file>`, integrating `<Stage 1 findings>`. Enforce first-screen discipline, full-width tables, UPPERCASE chips, Fabric-safe anchors, `<expand>` for deep inventories, and Say-Everything-Once. Preserve every technical invariant."*
- **Stage 3 Final Gate (`Opus 5.5 xhigh` Mode B OR `GPT-6.3 Astra xhigh` Rigor Gate):** Invoke `deus-anti-ai-roast` Mode B (surgical high-confidence fixes only, preserving human SA rhythm and Neon's layout). Never over-dry prose into choppy 8-word telegram bullets.

---

## 4. Blind 5-Axis Evaluation Rubric & Ship Gate

Run BEFORE (when refactoring) and AFTER Phase 4 deterministic gates exit `0`, using an **independent fresh read-only `Gemini 4 Neon (xhigh)` session** that never reads `*_backup` files or author rationales:

| Axis | Weight | What the Blind Judge Scores (`1–10`) |
| --- | --- | --- |
| **Voice & Human SA Judgment** | `25%` | Decisive accountable stance, plain wording, consequence-first depth, zero consultant/AI sludge, zero over-drying. |
| **Confluence Layout & Scannability** | `25%` | Clean first screen, `full-width` compact tables, consistent UPPERCASE chips, appropriate ASCII trees/diagrams, collapsed secondary walls. |
| **Say-Everything-Once & Structure** | `20%` | Single home per rule/SoT, zero prose repeating tables, clean separation of Pure SD vs operational companion docs, Deletion Test passed. |
| **Technical & Architectural Rigor** | `20%` | All six hard invariants intact (Organisational-Fit, Zero-Trust/Fail-Closed, Distributed-Systems Honesty, Single-Owner SoT/Read-Over-Copy, Reversibility/Transition, Verified-Truth/Policy-Boundary) + quantitative flip conditions where options trade off. |
| **Typography & XML Hygiene** | `10%` | US English consistency, Unicode operators (`→ ≤ ≥ ×`), zero backtick noise, zero meta-sentences, clean Fabric anchors & links. |

**Formula:** `Total = 0.25*Voice + 0.25*Layout + 0.20*SEO + 0.20*Rigor + 0.10*Typo`
- Calibration anchors: `7.0` = decent corporate doc · `8.5` = strong Deus Voice · `9.0+` = **SHIP** · `9.5+` = near-flawless.
- **Hard Ship Rule:** Score `>= 9.0/10` with zero open P0/P1 findings and exit `0` on all deterministic gates → **SHIP** (park P2 items in backlog).
- **Hard Polish Cap (`deus-anti-rabbit-hole`):** Max **2** targeted polish rounds on P0/P1 only. Never launch a 3rd polish loop chasing `9.2 → 9.6`.
- **Delivery Receipt:** Always report final `X/10` + `Path to 10/10` (`<missing gate> → <action> → <evidence>`).

---

## 5. Follow-Up Edit Inertia, Lean Fan-Out & Rollover Rules

1. **Follow-Up Edit Inertia Rule:** Direct edits inside the parent orchestrator thread stop strictly at:
   - typos or punctuation fixes;
   - `1–2` factual sentences (`<= ~80` words of prose);
   - pure tabular data updates (status chips, dates, version numbers, issue keys) with no narrative rewrite.
   Any tone/register shift, rewritten section, new subsection, or `> ~80`-word prose addition MUST update the locked Spec and re-run the isolated 3-stage pipeline without dropping Stage 2 Editor.
2. **Lean Fan-Out Cost Guardrail:**
   - Tier 1 reviews run single-pass (zero subagents).
   - Phase 0 live discovery uses at most `<= 3` targeted read-only workers; state rough token cost and get user approval before exceeding 3 discovery subagents.
   - Fix small P1 findings directly instead of launching extra delegate threads.
3. **Context Rollover Hygiene:**
   - Parent thread bloat accounts for over half of total token spend when left unchecked.
   - Roll over the parent orchestrator thread every **1–2 heavy document batches** (`~30–35%` context fill) via a compact live status checkpoint (`STATUS.md` / handoff), starting the next batch in a clean session.
4. **Pivot Rule:** After **2 failed fix loops** on any gate or review finding, STOP patching symptoms, re-enter Plan Mode, or reset cleanly in a fresh session.
