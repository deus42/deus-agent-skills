---
name: deus-anti-ai-code-slop
description: Deterministic zero-LLM codebase and diff auditor that detects AI code slop, benchmaxxing, test weakening, one-off script graveyards, large data blobs in source, and duplicated retry/lease infrastructure. Use when auditing a repository for AI rabbit holes, gating staged or branch diffs before commit/PR, or deciding what over-engineered code to cut or generalize.
---

# Anti-AI Code Slop & Benchmaxxing Auditor (`deus-anti-ai-code-slop`)

Counterpart to `deus-anti-ai-roast` (prose) and `deus-anti-rabbit-hole` (scope discipline). Catches **structural code slop** that passes tests while rotting maintainability — especially **benchmaxxing** (hardcoding branches for specific test/eval inputs, test-runner shortcuts in production code, weakened assertions, or copy-pasted sync/retry scaffolding).

## Workflow (2 Stages — Deterministic Gate First)

### Stage 1: Run the Bundled Scanner (Zero LLM)
Run `scripts/scan.mjs` inside this skill directory before reading files manually (Node 20+, zero dependencies):

```bash
# 1. Full repository audit (fails closed with exit 2 on missing/invalid path)
node <skill-dir>/scripts/scan.mjs <repoPath>

# 2. Pre-commit gate (inspects ONLY the git index; unstaged edits cannot mask staged defects)
node <skill-dir>/scripts/scan.mjs <repoPath> --staged

# 3. Working-tree or PR branch diff gate (includes untracked files; fails closed on bad ref or unreadable/oversized code)
node <skill-dir>/scripts/scan.mjs <repoPath> --diff                # uncommitted + untracked vs HEAD
node <skill-dir>/scripts/scan.mjs <repoPath> --diff <baseRef>      # committed + uncommitted vs baseRef

# 4. Shared dirty tree (scope strictly to your owned files)
node <skill-dir>/scripts/scan.mjs <repoPath> --diff --paths src/foo.ts,tests/foo.test.ts
node <skill-dir>/scripts/scan.mjs <repoPath> --diff --paths-file /tmp/owned-paths.txt
```

- **Exit codes (`--diff` / `--staged`):** `0` = `CLEAN`, `1` = `WARN_CHECK_EDGE_CASING`, `2` = `BLOCK_SLOP_REVIEW` or `ERROR_FAIL_CLOSED`. Pass `--json` for machine output or `--no-fail` for advisory runs.
- **Optional domain extensions:** pass `--support-paths <regex>` to include repo-specific support/scraper path tokens or `--domain-ids <regex>` to catch repo-specific hardcoded catalog IDs in executable code.
- **Explicit suppressions:** annotate proven false positives inline with `// slop-ok: <reason>` (or `# slop-ok: <reason>`). The scanner counts suppressions so misuse stays visible.

### Stage 2: Focused Triage (Read Only Top Suspects)
Inspect only the top 10–15 flagged files from Stage 1 and classify each finding:

- **CUT / ARCHIVE** — Dead or overfitted code to delete or move out of source:
  - Test/eval overfitting (literal-branch patches for known examples, production `VITEST`/`PYTEST`/`NODE_ENV=test` shortcuts, skipped/deleted assertions, sparse cherry-picked numeric maps).
  - Dated one-off `repair-*` / `curate-*` / `patch-*` scripts left permanently under `scripts/`.
  - `>= 250 KB` raw JSON/CSV/SQL data dumps checked into source directories.
- **COLLAPSE / GENERALIZE** — Real need solved by copy-paste sprawl:
  - Entity/alias override maps (`>= 6` entries) hardcoded in source logic instead of DB, config, or asset files (UI/i18n/HTTP header configs are excluded).
  - Duplicated retry, lease, checkpoint, or circuit-breaker helpers reinvented per integration.
  - Git fix-loop scopes (`>= 65%` `fix:` over `>= 4` commits) or files with `>= 3` fixes in 15 commits patching symptoms instead of the root seam.
- **LEGITIMATE COMPLEXITY** — Required domain complexity (auth, billing, core state machines). Explicitly mark it green so cleanup never harms core behavior.

## Hard Anti-Benchmaxxing Rules (Apply on Every Code Change)

1. **Generalization Test (No Test-Case Overfitting):**
   - *Rule:* Never add a hardcoded literal branch, test-env check, or assertion skip just to turn known examples green.
   - *Bad:* `if (query === "sample title") return cachedResult;` or `if (process.env.VITEST) return 42;`
   - *Good:* Fix the parser, index, or contract so an unseen sibling input works without adding another branch — or document an explicit scope boundary.
2. **Data Stays Out of Source Logic:**
   - *Rule:* Keep entity override tables (`>= 6` specific names/URLs/IDs), year-pinned importers, and `>= 250 KB` data dumps in DB, CMS, or dedicated `assets/` / `data/` folders.
   - *Counterexample (allowed):* Standard i18n dictionaries, theme tokens, HTTP headers, or small protocol enums.
3. **No One-Off Script Graveyards:**
   - *Rule:* Never commit dated single-record repair scripts (`repair-record-YYYYMMDD.py`). Use a parameterized CLI or run disposable maintenance outside git.
4. **Reuse Shared Queue/Retry Primitives:**
   - *Rule:* Before writing a new lease, checkpoint, backoff, or retry loop, reuse the repo's shared primitive.
5. **Kill Symptom Fix-Loops on the 3rd Fix:**
   - *Rule:* After 2 `fix:` commits on the same edge-case family or file, block the 3rd band-aid and redesign the underlying invariant.
6. **Proportionality Cap:**
   - *Rule:* Do not let a secondary integration grow larger than core product modules or accumulate brittle mock-heavy tests (`> 3x` test-to-code ratio).

## Audit Output Format

- Risk bands (full repo): `0.0–3.4` = `CLEAN` · `3.5–6.9` = `TRIM_SLOP` · `7.0–10.0` = `ARCHITECTURAL_RESET`

```markdown
## Slop & Edge-Case Scorecard
- Overall Risk: X.X / 10 (from scan.mjs)
- Product vs Support Split: X% product / Y% support-infrastructure
- Verdict: CLEAN | TRIM_SLOP | ARCHITECTURAL_RESET

## Top Findings (Cut / Collapse / Keep)
1. [CUT/COLLAPSE/KEEP] **<Pattern>** — `<file:lines>` (N LOC): <evidence + root cause>.

## Highest-ROI Cleanup Plan (Max 3 Actions)
1. <Smallest cut with highest maintenance reduction>
```
