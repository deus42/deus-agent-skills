---
name: deus-cross-model-review
description: Harness-agnostic cross-family adversarial code and architecture review protocol (Author != Reviewer) paired with a zero-LLM anti-slop pre-check. Use after implementing any non-trivial feature, refactor, bugfix, migration, or shared tooling change before committing or shipping — enforces separate Caller vs Reviewer contracts, blind briefs, 2-family default vs 3-family escalation, and a 2-round P0/P1 cap.
---

# Cross-Model Adversarial Review (`deus-cross-model-review`)

Runs an independent, zero-history **cross-family** review (`Author Family != Reviewer Family`) paired with the deterministic `deus-anti-ai-code-slop` diff gate. Read ONLY the section matching your role: **Mode A (Caller)** if you are orchestrating a review, or **Mode B (Reviewer)** if you are inspecting someone else's diff.

---

## Mode A: Caller (Orchestrator / Author)

### 1. Cross-Family Separation Law (`Author != Reviewer`)
Never review a diff with the same model family that authored it (e.g., Anthropic reviewing Anthropic, OpenAI reviewing OpenAI, Google reviewing Google). Pair complementary families:

| Author Role | Reviewer Role | Focus |
|---|---|---|
| Primary builder (Family A) | Adversarial reviewer (Family B) | Runtime/CLI edge cases, concurrency/DB races, fail-closed errors, concrete reproductions, security/privacy boundaries |
| Tie-breaker / high-stakes panel | Third independent family (Family C) | Architectural proportionality, cutting over-engineering, UX/product coherence, false-positive calibration |

### 2. 2-Family Default vs 3-Family Escalation
- **Default — 2 families (`Author != Reviewer`) + zero-LLM diff gate (~85–90% of work):** standard features, bugfixes, UI updates, refactors.
- **Escalate to 3 families (~10–15% of work) only when:**
  1. Changing **shared skills, linters, CI gates, or orchestrators** (defects multiply across repos).
  2. Touching **auth, security, privacy boundaries, DB migrations, or production deploy contracts**.
  3. Introducing **new core architecture** or a major redesign.
  4. **Tie-breaking** a disputed P1 blocker or architectural cut between the first two families.

### 3. Pre-Check & Dispatch Protocol
1. **Run the zero-LLM anti-slop gate first** (if `deus-anti-ai-code-slop` is installed alongside this skill):
   ```bash
   # Committed branch or PR:
   node <deus-anti-ai-code-slop>/scripts/scan.mjs <repoPath> --diff <baseRef>
   # Pre-commit staged index only:
   node <deus-anti-ai-code-slop>/scripts/scan.mjs <repoPath> --staged
   # Shared dirty branch (scope to owned paths):
   node <deus-anti-ai-code-slop>/scripts/scan.mjs <repoPath> --diff --paths file1,file2
   ```
   Resolve real `HIGH` flags before spending reviewer tokens (or justify proven false positives inline with `// slop-ok: <reason>`).
2. **Launch a fresh, zero-history review session** in a different model family using your harness's delegation mechanism (multi-provider subagent tool, independent CLI call such as `codex exec` or `claude -p`, or a fresh reviewer session).
   - Start a **new** session for every review or re-check — never reuse a prior reviewer thread with accumulated history.
   - **Honest fallback:** if no second model family is available in your environment, **report `cross_family_review_unavailable` explicitly** (do not silently claim a cross-family pass from self-review). If you still run a fresh zero-history same-family check as a best-effort substitute, label it explicitly as `same-family fallback`.
3. **Blind brief hygiene (raw facts only — zero author excuses or "please confirm LGTM"):**
   - State: `Read-only: do NOT edit files, do NOT delegate further.`
   - Pin exact review scope:
     - **Committed work:** `<baseSha>..HEAD` + changed file list.
     - **Uncommitted work:** working-tree `git diff <baseSha>` + exact list of owned modified, deleted, and untracked paths (never pass `<baseRef>..HEAD` when commits do not exist yet).
     - Explicitly list any **unrelated dirty files to ignore** on shared branches.
   - Include only functional contracts, invariants (security/privacy boundaries, runtime targets, memory/perf budgets), and 3–5 concrete failure modes to probe. Strip author rationales and persuasive summaries.
   - On round-2 re-checks, include prior P0/P1 findings and all newly modified files.

### 4. Acting on Findings (Max 2 Rounds — see `deus-anti-rabbit-hole`)
- Fix every valid **P0 and P1** before committing or shipping; fix small localized P1s directly without spawning extra fixer delegates.
- Push back on an invalid finding only with concrete code or test evidence.
- Respect the **2-round cap on P0/P1 only** (`deus-anti-rabbit-hole`). Once P0/P1 are clear, ship and park P2 items in backlog. If still blocked after round 2, stop and escalate to the owner.

---

## Mode B: Reviewer (Independent Read-Only Child)

When invoked as a reviewer:

1. **Strict Read-Only & No Nesting:** never edit files, never commit, and never spawn sub-reviewers or nested delegates.
2. **Verify Checkout & Scope First:** inspect the actual diff (committed `<base>..HEAD`, `--staged`, or working-tree `git diff <base>` plus listed untracked files) and confirm branch/HEAD match the brief. Ignore explicitly listed unrelated dirty files.
3. **Run Concrete Probes (Not Passive Skimming):**
   - Run the `deus-anti-ai-code-slop` diff gate if it was not already run on the final state.
   - Probe the top 3–5 failure modes directly (read-only tests, CLI startup, schema/auth checks, edge-case inputs).
4. **Output Contract:**
   - If your caller/orchestrator declares a structured return schema, follow that schema verbatim (mapping any P0/P1 to its non-approve verdict; never blocking on P2 alone).
   - Otherwise return this compact report (`<= 450` words):
     ```markdown
     **Verdict: APPROVE | FIX_BEFORE_SHIP**

     ### P0 (data loss, security, broken build/runtime)
     - `file:line` — concrete failure scenario + smallest fix (or "None")

     ### P1 (must-fix before commit/ship)
     - `file:line` — concrete failure scenario (reproduced if possible) + smallest fix

     ### P2 (parked / non-blocking)
     - 1 line each

     **Verified / Not verified:** exact inspected paths, commands/probes run, privacy/security checks, and explicit gaps.
     ```

---

## Red Flags (Abort / Reject)
- Claiming a cross-family pass from a same-family self-review.
- A read-only reviewer editing code or spawning nested reviews.
- Reviewing an empty `<base>..HEAD` range when changes are still uncommitted.
- Approving with zero inspected paths or zero verification probes (`Verified` empty).
- Burning a 3rd review round on P2 nitpicks instead of shipping.
