---
name: deus-anti-rabbit-hole
description: Universal anti-rabbit-hole and center-of-gravity governance skill for software, UI, architecture, and writing. Keeps agents and reviews locked on top-down vision and highest-impact work, caps polish loops at 2 P0/P1 rounds, prevents task-jumping, and parks P2 detours in backlog.
---

# Anti-Rabbit-Hole & Center-of-Gravity Gate (`deus-anti-rabbit-hole`)

Use during planning, multi-agent execution, and code/UI/document reviews. Its job is to stop drift into diminishing-returns polish loops, speculative refactors, or task-jumping so attention stays locked on the product's **center of gravity**.

## The 5 Mandatory Controls

### 1. Center-of-Gravity Kill-Switch
Before starting any subtask, fix pass, or review loop, ask:
> *"Does this directly advance the core loop, primary user experience, or biggest visible defect — or is it a diminishing-returns detour?"*

- **YES (core lever or P0/P1 blocker):** execute cleanly.
- **NO (micro-polish, speculative refactor, side idea):** stop immediately, log 1 line in the backlog/tracker, and return to the core lever.

### 2. Top-Down Order Law
Close gaps in strict descending order:
1. **Vision & Center of Gravity** (why it matters, core value)
2. **Scope & Architecture** (major systems, boundaries, user flow)
3. **Concrete Details** (layout, copy, edge cases, micro-tuning)

Never spend turns polishing Level 3 details while a Level 1 or Level 2 gap remains open.

### 3. Hard Polish Cap (Max 2 Rounds on P0/P1 Only)
This skill is the canonical owner of the review/polish round cap across all sibling skills:
- Fix **P0 and P1 blockers only**, strictly capped at **2 targeted fix rounds**.
- Once P0/P1 blockers are clear and the quality gate passes, **ship** — never launch a 3rd "perfectionism" round.
- Park all P2 observations in a 1-line backlog list without delaying delivery.
- If a blocking defect still fails after round 2, stop patching symptoms and escalate or re-plan from root cause.

### 4. Single-Focus Lock (No Task-Jumping)
- Stay strictly on the active task/ticket until acceptance or an explicit owner pivot.
- When testing or review uncovers a real but unrelated bug outside owned paths, file it as a separate 1-line ticket/backlog item instead of expanding the current diff.

### 5. No Invented Scope & No Symptom Band-Aids
- Neither implementers nor reviewers may invent unrequested features, decorative chrome, or speculative abstractions outside the locked spec.
- Cutting clutter beats adding compensating flags or extra UI.
- Reject edge-casing, benchmaxxing (hardcoding literal branches or test-env shortcuts for known examples), one-off script graveyards, and 3rd-time symptom patches. When `deus-anti-ai-code-slop` is installed, run its zero-LLM scanner gate before commit.

## Red-Flag Rabbit Holes (Abort Immediately)

- Arguing over minor spacing, cosmetic variable renames, or micro-optimizations while a core UX, correctness, or architectural defect is open.
- Re-reviewing an already-passing surface to chase marginal score gains instead of shipping.
- Refactoring untouched adjacent modules "while we're here."
- Silently expanding one task into a second milestone without owner approval.
- Patching a symptom a 3rd time instead of redesigning the broken seam.

## Compact Gate Receipt

```markdown
- **Center of Gravity:** <1 line tying this pass to the active goal>
- **In Scope (P0/P1):** <concrete blockers only, or "None">
- **Cut / Parked (Rabbit Holes):** <1-line backlog items intentionally not chased now>
- **Decision:** SHIP | FIX_P1_ONLY (round X/2) | REDIRECT_TO_CORE
```
