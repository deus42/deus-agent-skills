# deus-agent-skills

A model-agnostic set of 8 Agent Skills for coding, cross-model review, architecture, code-first diagrams, UI craft, and writing — built around deterministic zero-LLM gates, independent cross-family review (`Author != Reviewer`), and anti-rabbit-hole discipline.

Works with Claude Code, OpenAI Codex, Cursor, Antigravity, and any harness supporting the [Agent Skills](https://skills.sh/) `SKILL.md` standard. Every skill functions standalone with built-in fallbacks; recommended sibling pairings and optional external tools are listed below.

## Install

Install all skills with `skills.sh`:

```bash
npx skills add deus42/deus-agent-skills
```

Or install a single skill:

```bash
npx skills add deus42/deus-agent-skills --skill deus-anti-ai-code-slop
```

## Included Skills

| Skill | Purpose | Bundled Tooling & Prerequisites |
|---|---|---|
| [`deus-anti-ai-code-slop`](skills/deus-anti-ai-code-slop/SKILL.md) | Detects AI code slop, benchmaxxing, test weakening, one-off script graveyards, large data blobs in source, and duplicated sync/lease/retry helpers. | [`scripts/scan.mjs`](skills/deus-anti-ai-code-slop/scripts/scan.mjs) + [`scan.test.mjs`](skills/deus-anti-ai-code-slop/scripts/scan.test.mjs) (Node 20+, git, zero deps) |
| [`deus-cross-model-review`](skills/deus-cross-model-review/SKILL.md) | Harness-agnostic cross-family adversarial review protocol (`Author != Reviewer`) with separate Caller and Reviewer contracts, blind briefs, and 2-family default vs 3-family escalation. | Works standalone; pairs best with a second model provider/CLI and `deus-anti-ai-code-slop` |
| [`deus-anti-rabbit-hole`](skills/deus-anti-rabbit-hole/SKILL.md) | Center-of-gravity governance: top-down order (`Vision -> Architecture -> Details`), canonical 2-round P0/P1 polish cap, single-focus lock, and P2 backlog parking. | Zero dependencies |
| [`deus-ui-taste-review`](skills/deus-ui-taste-review/SKILL.md) | Screenshot-first UI taste and minimalism gate across desktop dark/light (`1440×900`) and mobile (`390×844`), Dieter Rams subtraction pass, 7-axis scorecard blocking below 9/10, plus an opt-in strict-minimalism profile. | Browser screenshot capture (Playwright / CDP / harness browser) |
| [`deus-architect`](skills/deus-architect/SKILL.md) | Six-phase Solutions Architecture workflow for Solution Designs, HLS, ADRs, 1-pagers, and contracts, with 6 hard architectural invariants and 6 progressive-disclosure reference guides. | [`scripts/validate_confluence_xml.py`](skills/deus-architect/scripts/validate_confluence_xml.py) + tests (Python 3; optional Codex metadata in `agents/openai.yaml`; pairs best with `deus-voice`, `deus-anti-ai-roast`, `deus-drawing`) |
| [`deus-drawing`](skills/deus-drawing/SKILL.md) | Architecture diagram pattern language, 10 hard stakeholder diagram laws, dual dialects (cloud vendor-icon vs semantic card flow), canonical line grammar, and code-first vector authoring. | [`references/laws.md`](skills/deus-drawing/references/laws.md) + [`references/lucid-primitives.md`](skills/deus-drawing/references/lucid-primitives.md) (Lucid MCP or SVG) |
| [`deus-voice`](skills/deus-voice/SKILL.md) | Direct, accountable senior engineering voice and layout guide with tiered pre-draft intake, multi-stage separation, deliverable shapes, and Deletion Test. | Zero dependencies; pairs with `deus-anti-ai-roast` |
| [`deus-anti-ai-roast`](skills/deus-anti-ai-roast/SKILL.md) | Adversarial final copy gate owning the AI rhetorical-tell checklist, Ukrainian lexical lock, Mermaid 10+ safety rules, and anti-over-drying guardrail. | Zero dependencies |

## How to Pair Model Families (Model-Agnostic)

These skills intentionally avoid hardcoding ephemeral model version numbers or benchmark scores. Apply three timeless separation rules with whatever frontier providers you use:

1. **Code (`Author != Reviewer`):** Pair one model family for implementation with a different family for blind adversarial review (`deus-cross-model-review`). Escalate to 3 families only on shared gates/skills, auth/security/migrations, or core architecture.
2. **UI (`Builder != Visual Critic`):** Never let the model that wrote the UI grade its own screenshots (`deus-ui-taste-review`). Send real desktop + mobile screenshots to a fresh zero-history session in another family.
3. **Writing & Specs (`Writer != Editor != Final Gate`):** Separate drafting, layout/structure editing, and final Anti-AI/rigor review (`deus-voice` + `deus-anti-ai-roast`). When only one provider is available, still run fresh zero-history sessions per role and label the final check honestly as a same-family fallback.

## Standalone CLI Gates & Tests

When installed via `npx skills add`, skills live under `.agents/skills/<name>/` (or your harness's skills directory). When cloned directly, use `skills/<name>/`.

### Anti-AI Code Slop Scanner (Node 20+, zero dependencies)

```bash
# Installed via skills.sh: replace "skills/" with ".agents/skills/"
# Full repository audit (fails closed with exit 2 on missing/unreadable paths or unknown flags)
node skills/deus-anti-ai-code-slop/scripts/scan.mjs /path/to/repo

# Pre-commit gate (checks staged index only; unstaged edits or .gitattributes -diff cannot mask staged defects)
node skills/deus-anti-ai-code-slop/scripts/scan.mjs /path/to/repo --staged

# Branch / working-tree diff gate (includes untracked files)
node skills/deus-anti-ai-code-slop/scripts/scan.mjs /path/to/repo --diff main

# Shared dirty branch (scope strictly to your owned paths; literal pathspecs)
node skills/deus-anti-ai-code-slop/scripts/scan.mjs /path/to/repo --diff --paths src/foo.ts,tests/foo.test.ts

# Optional repo-specific patterns
node skills/deus-anti-ai-code-slop/scripts/scan.mjs /path/to/repo --support-paths 'billing|ledger' --domain-ids 'SKU-\d{5}'

# Run unit tests
node --test skills/deus-anti-ai-code-slop/scripts/scan.test.mjs
```

### Confluence Storage XML Validator (Python 3)

```bash
# Installed via skills.sh: replace "skills/" with ".agents/skills/"
python3 skills/deus-architect/scripts/validate_confluence_xml.py path/to/page.xml --advisory

# Run unit tests
python3 -m unittest discover -s skills/deus-architect/scripts -p 'test_*.py' -v
```

## License

[MIT](LICENSE)
