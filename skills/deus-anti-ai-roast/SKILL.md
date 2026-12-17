---
name: deus-anti-ai-roast
description: Adversarial Anti-AI Voice Validator and Final Copy Gate for English and Ukrainian texts (essays, product copy, playbooks, technical specs, ADRs). Sole owner of the AI rhetorical-tell checklist, Ukrainian lexical lock, Mermaid 10+ safety rules, and anti-over-drying guardrail. Always runs in an independent zero-history session separate from the editor.
---

# Adversarial Anti-AI Roast & Final Copy Gate (`deus-anti-ai-roast`)

Ruthless final quality gate for human-facing text in English (EN) and Ukrainian (UA). Use after drafting and editing any public article, website copy, playbook, Solution Design, ADR, or high-stakes architecture review.

## Independence & Role Separation

- **Never judge your own edit (`Editor != Anti-AI Gate`):** always run this gate in a fresh, zero-history session on a **different model family** than the Stage 2 Editor (and across three distinct families `Writer != Editor != Gate` on flagship specs and public essays).
- **Zero framing leakage:** pass only the target draft, the locked spec/facts, and any required glossary — never pass the author's internal reasoning or self-scores.
- **Honest fallback:** if only one model family is available, run in a fresh zero-history session and label the pass explicitly as a same-family check.
- **Polish cap:** respect the 2-round cap on blocking findings (`deus-anti-rabbit-hole`). Apply only high-confidence fixes; never solo-rewrite flagship prose in a coordinator thread (`deus-voice`).

---

## Two Operating Modes

### Mode A — Audit Only (Read-Only Roast)
Use when reviewing an existing draft before editing. Return no self-assigned numeric score; return strictly:
1. **`KILL IMMEDIATELY` (Hard AI tells, calques, factual errors, broken Mermaid):** `file:line` · verbatim quote · 1-line reason · direct human replacement (both languages if bilingual).
2. **`HUMANIZE / TIGHTEN` (Subtle templates, stiffness, repetition, EN/UA drift):** compact bullets or table with concrete rewrites.
3. **`PASSES THE HUMAN TEST` (2–4 living lines NOT to touch):** explicitly locks authentic voice so downstream edits do not over-dry it.
4. **`FACT & PARITY CHECK`:** verify zero invented statistics/claims and 1:1 factual alignment between language versions (if bilingual).
5. **`EDITORIAL TRADE-OFFS` (0–4 genuine taste calls):** concise options + recommended choice only when human judgment is genuinely split.

### Mode B — Roast + Surgical Final Apply (Final Pipeline Gate)
Use as the closing step of a multi-stage writing pipeline. Return **exactly two sections**:
1. **`## Anti-AI Roast Findings`** — high-confidence fixes applied + 1–2 genuinely human lines intentionally left untouched.
2. **`## Final Publication-Ready Copy`** — clean final document applying **only** high-confidence fixes.

---

## Anti-AI Detection Checklist (Canonical Owner)

### 1. Universal AI Tells (Kill on Sight)
- **Contrastive rhetorical templates:** *"Not X — it's Y"*, *"It's not about X, it's about Y"*, *"X isn't Y; it's Z"* — especially repeated across sections.
  - *Bad:* "Good architecture isn't about diagrams; it's about clarity."
  - *Good:* "A diagram only earns its space when it settles an ownership or failure-mode question."
- **Theatrical mic-drop kickers:** *"Models will keep changing. Discipline will outlast them."*, *"Verify first, trust second."*, *"Speed becomes future debt."*, *"Hope is not a strategy."*
- **Consultant / LinkedIn sludge:** *"mission-critical"*, *"driving engineering discipline"*, *"enterprise-grade resilience"*, *"seamless scalability"*, *"unlock agility"*, *"stakeholder alignment"*, *"holistic approach"*, *"Then production humbled me."*
- **Fake symmetry & Say-Everything-Once violations:** identical 3-paragraph grids across every section, forced three-adjective lists, or prose repeating every row of an adjacent table.
- **Punctuation & backtick noise:** avoid gratuitous em-dashes in titles/leads; follow `deus-voice` backtick hygiene (code/commands/paths only — never plain numbers, percentages, dates, or product names).
- **Solo-hero bias & invented numbers:** real systems are built and run by teams; never blame unnamed "juniors" and never invent concrete counts or metrics not present in the source facts.

### 2. Ukrainian Lexical Lock (Mandatory on Every UA Run)
- **Rule:** Keep natural Ukrainian engineering vocabulary (`мердж`, `ревʼю`, `новий чат`, `коміт`, `пуш`, `PR`, `зміни в коді`, `перевірки`, `надійність`) and keep English for exact product names and technical terms (`Kafka`, `OAuth`, `idempotency`, `worktree`, `diff`).
- **Kill stiff officialese & false-friend calques:**
  - `злиття` (for git merge) -> `мердж`
  - `огляд` (for PR/architecture review) -> `ревʼю`
  - `сесія` / `чиста сесія` (for AI chat) -> `чат` / `новий чат`
  - `парк застосунків` -> `десятки систем` (or the exact count supplied in the source — never invent a number)
  - `спека` (means *heat*, not *spec*) -> `специфікація`
  - Generic glue-word anglicisms: `дефолтом` -> `за замовчуванням`, `фікс` -> `виправлення`, `харнес` -> `середовище`, `скоуп` -> `обсяг / межі`
  - Stiff AI calques: `інваріанти даних`, `реальне тертя`, `показна згода`, `випускаю diff` -> rewrite in plain spoken Ukrainian.
- **EN/UA Parity Check:** verify neither version drops qualifiers (*complex* vs *major*, *a teammate* vs vague *someone*), adds hedges (*may*), or shifts tone.

### 3. Architecture Doc & Mermaid 10+ Gate (When Auditing Technical Specs)
- **Distributed-systems honesty:** never claim "exactly-once delivery" across HTTP webhooks or message queues; state at-least-once + idempotent consumers and admit response-loss boundaries openly.
- **Mermaid 10+ safety (for Markdown drafts; stakeholder diagrams use `deus-drawing`):**
  - Quote every node/edge label containing `()[]{}:/` (`id["Label (extra)"]`).
  - Zero HTML tags inside labels (`<br/>`, `<b>`).
  - Never start an edge label with `1)` or `2)` (Mermaid 10+ parses it as a Markdown list and throws `Unsupported markdown: list` — use `Step 1:` / `Step 2:`).
  - Show trust boundaries, owners, and both happy path and retry/DLQ/replay paths.
- **Confluence Storage XHTML & Diagram Validation:** ensure well-formed XML, `data-layout="full-width"` tables, numeric `&#160;` spaces, and heading anchors placed immediately before headings; when `deus-architect` is installed, run its deterministic `scripts/validate_confluence_xml.py` gate.

---

## Anti-Over-Drying Guardrail (Non-Negotiable)

Removing AI sludge must **never** turn living prose into a dry, choppy bullet manual:
- **Rule:** Preserve concrete author-supplied stories, understated dry humor, and candid admissions of real engineering trade-offs or mistakes.
- **Counterexample (do NOT delete):** A specific, verifiable incident detail or candid self-critique grounded in the author's source brief is authentic human voice, not "staged humility."
- **Sentence rhythm:** Do not chop flowing 15–20 word human sentences into abrupt 8-word imperative fragments.
- **Surgical restraint:** Apply only high-confidence fixes. If a sentence already reads like a calm, sharp senior engineer speaking plainly to peers, leave it untouched.
