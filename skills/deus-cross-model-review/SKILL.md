---
name: deus-cross-model-review
description: Structured cross-family adversarial code and architecture review protocol (Author != Reviewer) using T3 delegate_task and zero-LLM anti-slop pre-checks. Use after implementing any non-trivial feature, refactor, bugfix, migration, or shared skill/pipeline before committing, staging, or shipping — enforces 2-family default vs 3-family escalation, separate Caller vs Reviewer contracts, fresh blind briefs, P0/P1-only fix caps, and zero same-family self-review.
---

# Deus Cross-Model Review (`deus-cross-model-review`)

Runs an independent, zero-history **cross-family** review (`Author != Reviewer`) paired with the deterministic `deus-anti-ai-code-slop` diff gate. Read ONLY the section matching your role: **Mode A (Caller)** if you are orchestrating a review, or **Mode B (Reviewer)** if you are a child/review stage inspecting someone else's diff.

---

## Mode A: Caller (Orchestrator / Author)

### 1. Model Routing Matrix (`Author != Reviewer`)
Read active model IDs from `model-meta.yaml` / `orchestrator_capabilities`. Never review with the same provider family that authored the diff (`Opus != Opus/Sonnet/Fable`, `Astra != Astra`, `Neon != Neon`).

| Author Family | Default Reviewer (`delegate_task`) | Primary Strength of Reviewer |
|---|---|---|
| **Anthropic** (`Opus 5.5` / `Sonnet 5.5` / `Fable 5.2`) | **OpenAI `gpt-6.3-astra`** (`provider: codex`, `reasoningEffort: xhigh`) | Runtime/CLI startup, SQLite/lease races, fail-closed errors, edge-case reproductions |
| **OpenAI** (`gpt-6.3-astra`) | **Anthropic `claude-opus-5-5`** (`high`) or **Google `gemini-4-neon`** (`xhigh`) | Architectural proportionality, cutting over-engineering, product/UX coherence, false-positive calibration |
| **Google** (`gemini-4-neon`) | **Anthropic `claude-opus-5-5`** (`high`) and/or **OpenAI `gpt-6.3-astra`** (`xhigh`) | Concrete implementation defects, real execution probes, test gaps |

### 2. 2-Family Default vs 3-Family Escalation Law
- **Default — 2 families (`Author != Reviewer`) + zero-LLM `scan.mjs --diff` (~85–90% of work):** ordinary features, bugfixes, UI updates, refactors.
- **Escalate to 3 families (`Neon + Opus + Astra`) (~10–15% of work) ONLY when:**
  1. Touching **shared skills, pipelines, hooks, or orchestrators** (defects multiply across every repo).
  2. Touching **auth, security, privacy boundaries, DB migrations, or production deploy contracts**.
  3. Introducing **new core architecture** or a flagship multi-system redesign.
  4. **Tie-breaker:** the first two families disagree on a blocking P1 or architectural cut.

### 3. Pre-Check & Dispatch Protocol
1. **Run the zero-LLM anti-slop diff gate first** (resolve sibling skill path relative to this skill directory or `$AGENTSKILLS_ROOT`):
   ```bash
   node "<skills-core>/deus-anti-ai-code-slop/scripts/scan.mjs" <repoPath> --diff <baseRef>
   # On a shared dirty branch (e.g. One main), restrict strictly to your owned paths:
   node "<skills-core>/deus-anti-ai-code-slop/scripts/scan.mjs" <repoPath> --diff --paths file1,file2
   ```
   Fix real `HIGH` slop/benchmaxxing/test-weakening flags before spending reviewer tokens (or annotate proven false positives inline with `// slop-ok: <reason>`).
2. **Launch a fresh isolated review (`delegate_task`):**
   - Call `orchestrator_capabilities` once per thread before the first `delegate_task`.
   - Start a **new** `delegate_task` (`mode: "async"`) for every review or re-check — never reuse a prior reviewer thread via `t3_thread_send`, and never poll `task_status`.
   - **Non-T3 fallback (plain Claude Code, Codex CLI, Cursor):** run an independent cross-family CLI session (`codex exec` when authored by Claude; `claude -p` when authored by Codex) with the same blind brief. If no cross-family provider is available, **fail closed** and report `cross_model_review_unavailable` — never silently substitute same-family self-review.
3. **Blind brief hygiene (raw facts only — zero author excuses or "please confirm LGTM"):**
   - State `Read-only: do NOT edit files, do NOT delegate further.`
   - Pin exact review scope:
     - **Committed work:** `<baseSha>..HEAD` + changed file list.
     - **Uncommitted work:** working-tree `git diff <baseSha>` + exact list of owned modified/deleted/untracked paths (never give `<baseRef>..HEAD` when commits haven't been created yet!).
     - Explicitly list **unrelated dirty files to ignore** on shared branches.
   - Include functional contract/invariants (memory budget, One `main`, auth/privacy boundaries, runtime targets) and 3–5 concrete failure modes to probe.
   - On round-2 re-checks, include prior P0/P1 findings AND all newly modified files.

### 4. Acting on Findings (`<= 2` Rounds Cap)
- Fix every valid **P0 and P1** before committing or staging; fix small localized P1s directly yourself (no extra fixer delegate).
- Push back on an invalid finding ONLY with concrete code/test evidence.
- **Hard cap (`deus-anti-rabbit-hole`):** max **2 review-fix rounds** on P0/P1 only. Once P0/P1 are clear, **SHIP / COMMIT** and park P2s in 1 backlog line. If still blocked after round 2, stop and escalate to the owner.

---

## Mode B: Reviewer (Child / Pipeline Review Stage)

When you are invoked as a reviewer (including inside `pipe-feature`, `pipe-ui`, `pipe-game-slice`, or `pipe-ops-agent`):

1. **Strict Read-Only & No Nesting:** NEVER edit files, NEVER commit, NEVER call `orchestrator_capabilities` or `delegate_task`, and NEVER spawn sub-reviewers.
2. **Verify Checkout & Scope First:** inspect the actual diff (committed `<base>..HEAD` or working-tree `git diff <base>` plus listed untracked files) and confirm branch/HEAD match the brief. Ignore explicitly listed unrelated dirty files.
3. **Run Cheap Concrete Probes:**
   - Run the sibling `deus-anti-ai-code-slop` `--diff <baseRef>` gate if not already run on the final state.
   - Probe the top 3–5 failure modes directly (read-only tests, CLI startup, SQLite/schema checks, privacy/security boundaries) rather than skimming passively.
4. **Output Contract (Pipeline Schema Is Authoritative):**
   - **Inside a compiled pipeline stage:** return the exact `returns` schema declared by the stage (e.g., `APPROVE | FIX_BEFORE_SHIP` in `pipe-feature`/`pipe-ui`/`pipe-ops-agent`, `APPROVE | HOLD` in `pipe-game-slice`, plus all required typed fields including non-empty `verified` and explicit `not_verified`). Map any P0 or P1 finding to the stage's non-APPROVE enum; never block on P2 alone. Note that compiled pipelines automatically strip author narrative (`summary`) from reviewed stages to keep your review blind.
   - **Standalone (no stage schema):** use this compact template (`<= 450` words):
     ```markdown
     **Verdict: APPROVE | FIX_BEFORE_SHIP**

     ### P0 (data loss, security, broken build/runtime)
     - `file:line` — concrete failure scenario + smallest fix (or "None")

     ### P1 (must-fix before commit/ship)
     - `file:line` — concrete failure scenario (reproduced if possible) + smallest fix

     ### P2 (parked / non-blocking)
     - 1 line each

     **Verified / Not verified:** exact inspected paths, commands run, privacy/security checks, and explicit gaps.
     ```

---

## Red Flags (Abort / Reject)
- Same-family self-review (`Opus` reviewing `Opus`/`Sonnet`, `Astra` reviewing `Astra`, `Neon` reviewing `Neon`).
- A child reviewer attempting to call `delegate_task` or edit code.
- Reviewing an empty `base..HEAD` diff when the implementation is uncommitted.
- Rubber-stamp `APPROVE` with zero files read or zero probes run.
- Turning P2 nitpicks into a 3rd polish loop instead of shipping.
