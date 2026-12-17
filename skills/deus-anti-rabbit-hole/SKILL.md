---
name: deus-anti-rabbit-hole
description: Universal anti-rabbit-hole and center-of-gravity governance skill for every project (games, web apps, UI, writing, infra). Keeps agents and reviews locked on top-down vision and highest-impact work, prevents micro-polishing loops, stops task-jumping, and parks P2/side detours cleanly in backlog.
---

# Deus Anti-Rabbit-Hole & Center-of-Gravity Gate (`deus-anti-rabbit-hole`)

Use this skill during **top-down planning interviews**, **multi-agent execution**, **code/UI/AI-gamer reviews**, and **`grill-me-review`** across every project. Its sole job is to stop models from drifting into low-impact polishing loops, speculative refactors, or task-jumping — keeping all token spend and owner attention locked on the product's **center of gravity**.

## The 5 Mandatory Controls

### 1. Center-of-Gravity Test (Kill-Switch)
Before starting any subtask, fix pass, or review loop, ask:
> *"Does this directly advance the product's core loop, primary user experience, or biggest visible defect — or is it a diminishing-returns detour?"*

- If **YES (core lever / P0–P1 blocker)** → execute cleanly.
- If **NO (micro-polish / speculative refactor / tangential idea)** → **STOP immediately**, log 1 line in the backlog/tracker, and return to the core lever.

### 2. Top-Down Order Law
Always close gaps in strict descending order:
1. **Vision & Center of Gravity** (why it matters, what makes the product great)
2. **Scope & Architecture** (major systems, visual direction, user flow)
3. **Concrete Details** (exact layout, copy, timings, edge cases)

Never burn turns polishing micro-details (pixel nudges, decimal alphas, helper abstractions, minor copy flourishes) while a Level 1 or Level 2 gap remains unresolved.

### 3. Hard Polish Cap (`≤ 2` Rounds on P1 Only)
- Review and taste loops fix **P0/P1 blockers only**, strictly capped at **2 targeted fix passes**.
- Once P0/P1 blockers are clear and quality crosses the bar (e.g., `≥ 9/10` UI taste, green build/playcheck), **SHIP to the owner** — never trigger a 3rd "perfectionism" pass.
- All P2 observations go into a short `Parked / Backlog` list without delaying delivery.

### 4. Single-Focus Lock (Zero Task-Jumping)
- Stay strictly on the active milestone / Linear ticket queue until acceptance or an explicit owner pivot.
- When playtesting or reviewing uncovers a real but separate issue outside the active ticket's owned paths/goal, capture it in 1 line as a **separate tracker ticket** (with a brief spec seed) instead of hijacking the current branch or mixing unrelated edits.

### 5. No Invented Scope
- Neither implementers nor reviewers may invent unrequested features, extra settings, decorative HUD chrome, or premature abstractions not grounded in the locked spec.
- Cutting clutter always beats adding compensating UI or band-aid flags.

### 6. No Edge-Casing / No Benchmaxxing (Hard Stop)
- **Zero prompt/test overfitting:** never hardcode single-title/single-entity branches, test-env shortcuts, test skips/deleted assertions, or `> 5`-entry ID/URL/alias maps in logic just to turn known cases green. Pass the **Generalization Test**: if swapping the example for an unseen sibling requires another entry or `if`-branch, stop and fix the architecture (or explicitly bound scope) instead.
- **No symptom patch-loops (stop after 2 fixes):** after 2 `fix:` commits on the same edge-case family or file, the 3rd fix must redesign the root invariant instead of layering another fallback.
- **No one-off script graveyards or raw data blobs in source:** never commit dated `repair-*-YYYYMMDD.*` scripts or `>= 250 KB` data dumps into source folders; run `deus-anti-ai-code-slop` (`scan.mjs --diff <baseRef>` for committed work, or `--diff` for uncommitted work) before merge.

## Red-Flag Rabbit Holes (Abort Immediately When Spotted)

- Spending > 1 turn arguing over `< 2 px` spacing, `0.02` alpha tweaks, or renaming private helper variables when a core UX/art/gameplay flaw exists.
- Re-reviewing an already-passing surface to chase `9.8 → 9.9` instead of shipping to the owner.
- Refactoring untouched adjacent modules "while we're here."
- Silently expanding a ticket into a second milestone without owner approval.
- Asking the owner low-level micro-questions before high-level direction is locked.
- Adding a hardcoded entity/alias/regex workaround for 1 failing benchmark query or 1 broken upstream record instead of generalizing or scoping it out.

## Compact Gate Receipt (Use Inside Reviews & `grill-me-review`)

```markdown
- **Center of Gravity:** <1 line tying this pass to the vision & active ticket goal>
- **In Scope (P0/P1):** <concrete blockers only, or "None">
- **Cut / Parked (Rabbit Holes):** <1-line backlog items intentionally NOT chased now>
- **Decision:** SHIP | FIX_P1_ONLY (round X/2) | REDIRECT_TO_CORE
```
