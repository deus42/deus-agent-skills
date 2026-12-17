---
name: deus-anti-ai-code-slop
description: Deterministic codebase and diff auditor that detects AI code slop, edge-casing, benchmaxxing, test-overfitting, one-off script graveyards, and DIY infrastructure cloning, plus enforces hard anti-benchmaxxing guardrails before merge. Use when auditing a repository for AI rabbit holes, reviewing PRs/diffs from OpenAI/Claude/Gemini agents for overfitted patches, or deciding what over-engineered code to cut or generalize.
---

# Deus Anti-AI Code Slop & Anti-Benchmaxxing Auditor (`deus-anti-ai-code-slop`)

Counterpart to `deus-anti-ai-roast` (prose) and `deus-anti-rabbit-hole` (live process). Catches **structural AI code slop** that passes unit tests while rotting maintainability — especially **benchmaxxing** (hardcoding solutions to specific test/eval examples, test-env shortcuts, test weakening, cherry-picked IDs, or single-title heuristics — a failure mode across OpenAI, Claude, and Gemini agents alike).

## Workflow (2 Stages — Low Token Cost)

### Stage 1: Run Deterministic Scanner First (Zero LLM)
Always run the bundled scanner before reading random files:

- **Full repo audit:**
  ```bash
  node "<skills-core>/deus-anti-ai-code-slop/scripts/scan.mjs" <repoPath>
  ```
- **Pre-commit / PR diff gate (fails closed on bad ref or unreadable `--paths-file`; exits `2` on HIGH, `1` on WARN, `0` on CLEAN; always includes untracked files):**
  ```bash
  # Uncommitted + untracked work:
  node "<skills-core>/deus-anti-ai-code-slop/scripts/scan.mjs" <repoPath> --diff
  # Shared dirty tree (scope strictly to your owned changed paths):
  node "<skills-core>/deus-anti-ai-code-slop/scripts/scan.mjs" <repoPath> --diff --paths src/foo.ts,tests/foo.test.ts
  node "<skills-core>/deus-anti-ai-code-slop/scripts/scan.mjs" <repoPath> --diff --paths-file /tmp/my-paths.txt
  # Committed work / PR branch (always pass explicit base ref after committing):
  node "<skills-core>/deus-anti-ai-code-slop/scripts/scan.mjs" <repoPath> --diff <baseRef>
  ```
- Add `--json` for machine parsing, or `--no-fail` for advisory-only diff runs.
- Suppress proven false positives inline with `// slop-ok: <reason>` (or `# slop-ok: <reason>`); the scanner counts suppressions so misuse stays visible.

### Stage 2: Focused Triage (Read ONLY Top Suspects)
Inspect only the top 10–15 flagged files from Stage 1 (skip full-repo browsing) and classify every finding into one of three buckets:

- **🔴 CUT / ARCHIVE** — Dead or overfitted slop that should be deleted or moved out of `src/`:
  - Prompt/eval/test-case overfitting (hardcoded movie/book/user examples, literal-branch patches, production test-env shortcuts, skipped/deleted assertions, sparse cherry-picked numeric maps).
  - Dated one-off `repair-*` / `curate-*` / `patch-*` scripts left permanently in `scripts/`.
  - `>= 250 KB` raw JSON/CSV/SQL data dumps checked into source directories.
  - Over-engineered side-quest subsystems whose LOC dwarfs core domain modules.
- **🟡 COLLAPSE / GENERALIZE** — Real need solved by AI copy-paste sprawl:
  - Entity/URL/alias override maps (`> 5` entries) hardcoded in source code instead of DB/config/JSON data files.
  - Parallel DIY `*queue*` / `*runner*` / `*retry*` / `*lease*` / `*checkpoint*` engines reinvented per feature.
  - Git fix-loop scopes (`>= 65%` `fix:` over `>= 4` commits) or files with `>= 3` fixes in 15 commits patching symptoms instead of fixing the root seam.
- **🟢 LEGITIMATE COMPLEXITY** — Genuinely required business/domain complexity (auth, billing, core state machine). Explicitly mark it green so cleanup never damages core behavior.

## Hard Anti-Benchmaxxing Rules (Apply on Every Code Review & Implementation)

Reject or rewrite any change that violates these rules:

1. **Zero Test-Case Overfitting (No Benchmaxxing):**
   - Never add a hardcoded literal branch, synonym rule, entity ID, test-env check, or assertion skip just to turn known examples green.
   - **Generalization Test:** *"If I swap the entity name, language, or phrasing for an unseen sibling example, does this logic still work without adding another entry?"* If NO → reject the hack; fix the architecture (data table, FTS/embeddings, proper parser, or explicit scope boundary).
2. **Data Stays Out of Source Logic:**
   - Never check per-entity override maps (`> 5` specific IDs/URLs/names), year-pinned event importers (`*-2026-*`), or `>= 250 KB` raw data blobs into source logic. Store in DB, CMS, or dedicated `data/` assets.
3. **No One-Off Script Graveyards:**
   - Never commit dated single-record repair scripts (`repair-<thing>-YYYYMMDD.py`). Use a single parameterized CLI or run disposable fixes outside git.
4. **Reuse Shared Queue/Retry Primitives:**
   - Before writing a new runner, lease, checkpoint, backoff, or circuit-breaker, reuse the repo's shared primitive. Never build a parallel queue for one integration.
5. **Kill Symptom Fix-Loops on the 3rd Fix (Stop After 2):**
   - After **2** `fix:` commits on the same edge-case family or file, the **3rd fix is blocked** until the root invariant is redesigned.
6. **Proportionality Cap:**
   - Never let a secondary integration (one scraper, one rating badge, one visual heuristic) grow larger than a core product module or accumulate `> 3x` test-to-code ratio full of brittle mock-heavy edge-case tests.

## Verdict Mapping & Required Audit Output Format

- `0.0–3.4` → **`CLEAN`** · `3.5–6.9` → **`TRIM_SLOP`** · `7.0–10.0` → **`ARCHITECTURAL_RESET`**

```markdown
## Slop & Edge-Case Scorecard
- **Overall Risk:** X.X / 10 (from `scan.mjs`)
- **Product vs Support Split:** X% product / Y% support-scraper-heuristic
- **Verdict:** CLEAN | TRIM_SLOP | ARCHITECTURAL_RESET

## Top Findings (🔴 Cut / 🟡 Collapse / 🟢 Keep)
1. [🔴/🟡/🟢] **<Pattern Name>** — `<exact file:lines>` (`N LOC`, `M tests`): <1-2 lines of concrete evidence + root cause>.
...

## Highest-ROI Cleanup Plan (Max 3 Actions)
1. <Smallest cut with biggest LOC/maintenance reduction>
2. ...
```
