# deus-agent-skills

A focused set of 9 battle-tested Agent Skills for coding, cross-model review, architecture, code-first diagrams, UI craft, and writing — built around deterministic zero-LLM gates, strict cross-family review (`Author != Reviewer`), and anti-rabbit-hole discipline.

Works with Claude Code, OpenAI Codex, Cursor, Antigravity, and any harness supporting the [Agent Skills](https://skills.sh/) `SKILL.md` standard.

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

| Skill | Purpose | Bundled Tooling |
|---|---|---|
| [`deus-anti-ai-code-slop`](skills/deus-anti-ai-code-slop/SKILL.md) | Detects AI code slop, benchmaxxing, test weakening, one-off script graveyards, large data blobs in source, and duplicated sync/lease/retry infrastructure. | [`scan.mjs`](skills/deus-anti-ai-code-slop/scripts/scan.mjs) (zero-LLM Node CLI + unit tests) |
| [`deus-cross-model-review`](skills/deus-cross-model-review/SKILL.md) | Cross-family adversarial code and architecture review protocol with separate Caller and Reviewer contracts, blind briefs, 2-family default vs 3-family escalation, and a 2-round P0/P1 fix cap. | Pairs with `deus-anti-ai-code-slop` |
| [`deus-anti-rabbit-hole`](skills/deus-anti-rabbit-hole/SKILL.md) | Center-of-gravity governance: top-down order (`Vision -> Architecture -> Details`), 2-round polish cap on P0/P1 blockers, single-focus lock, and P2 backlog parking. | Gate receipt template |
| [`deus-ui-taste-review`](skills/deus-ui-taste-review/SKILL.md) | Screenshot-first UI taste and minimalism gate across desktop dark/light (`1440x900`) and mobile (`390x844`), Dieter Rams subtraction pass, 7-axis scorecard blocking below 9/10. | Rubric + cut-list format |
| [`deus-architect`](skills/deus-architect/SKILL.md) | Six-phase Solutions Architecture workflow for Solution Designs, HLS, ADRs, 1-pagers, and contracts, with progressive-disclosure reference playbooks and Confluence XML validation. | [`validate_confluence_xml.py`](skills/deus-architect/scripts/validate_confluence_xml.py) + 6 reference guides |
| [`deus-drawing`](skills/deus-drawing/SKILL.md) | Architecture diagram pattern language: dual dialects (cloud vendor-icon vs semantic card flow), ink/typography hierarchy, dash grammar, grid/spacing constants, and code-first Lucid MCP workflow. | Pairs with `diagram-constitution` |
| [`diagram-constitution`](skills/diagram-constitution/SKILL.md) | 10 non-negotiable stakeholder diagram laws, evidence discipline, deterministic bbox containment/overlap audit, verified AWS/Azure Lucid `className` catalog, hex palette, and Standard Import gotchas. | [`PRIMITIVES.md`](skills/diagram-constitution/PRIMITIVES.md) |
| [`deus-voice`](skills/deus-voice/SKILL.md) | Direct, accountable human writing and layout guide for engineering specs, architecture reviews, essays, and bilingual EN/UA documents. | Multi-stage writing matrix |
| [`deus-anti-ai-roast`](skills/deus-anti-ai-roast/SKILL.md) | Adversarial final copy gate catching AI rhetorical templates, consultant sludge, Ukrainian calques, Mermaid 10+ parse traps, and over-drying. | Mode A (read-only) & Mode B (final apply) |

## Standalone CLI Gates

### Anti-AI Code Slop Scanner (Node 20+, zero dependencies)

```bash
# Full repository audit
node skills/deus-anti-ai-code-slop/scripts/scan.mjs /path/to/repo

# Pre-commit / PR diff gate (fails closed with exit 2 on HIGH flags or invalid ref)
node skills/deus-anti-ai-code-slop/scripts/scan.mjs /path/to/repo --diff main

# Scope strictly to your owned files on a shared dirty branch
node skills/deus-anti-ai-code-slop/scripts/scan.mjs /path/to/repo --diff --paths src/foo.ts,tests/foo.test.ts

# Run the scanner test suite
node --test skills/deus-anti-ai-code-slop/scripts/scan.test.mjs
```

### Confluence Storage XML Validator (Python 3)

```bash
python3 skills/deus-architect/scripts/validate_confluence_xml.py path/to/page.xml --advisory
```

## License

[MIT](LICENSE)
