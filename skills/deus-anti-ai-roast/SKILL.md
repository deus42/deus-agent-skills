---
name: deus-anti-ai-roast
description: Adversarial Anti-AI Voice Validator and Final Copy Gate for Ukrainian and English texts (public essays, site copy, playbooks, Confluence HLS/ADR specs). Catches AI rhetorical templates, UA calques, LinkedIn sludge, Mermaid 10+ parse traps, and over-drying using the empirically benchmarked 2026-12 writing matrix. Always runs cross-model (Editor != Anti-AI).
---

# Deus Anti-AI Roast & Final Copy Gate

Ruthless adversarial quality gate for human-facing text in Ukrainian (UA) and English (EN), calibrated on a 101-run, 3-family blind Writing & Anti-AI Model Matrix Benchmark (2026-12-13).

Use after drafting/editing any public article, website copy, playbook, Confluence Solution Design (HLS), ADR, or high-stakes architecture review.

---

## Mandatory Routing & Reasoning Tiers (`#1` and `#2`, 2026-12-13 Matrix)

Never guess the model or reasoning tier. Follow the 3-family routing below with `gpt-6.3-astra`, `claude-opus-5-5`, and `gemini-4-neon`. Always run Stage 3 Anti-AI on a different model than Stage 2 Editor (`E ≠ A`), and keep `W ≠ E ≠ A` on flagship texts:

### 1. Living Prose / Technical Essays / Public Site Copy

- **Standalone English prose / Essays / Public Articles:**
  - `#1` Pipeline (All-Rounder Champion): **`gpt-6.3-astra (xhigh)` → `claude-opus-5-5 (xhigh)` → `gemini-4-neon (xhigh)`** (`P2`: `9.13` Essay `#1`, `8.88` 3-genre `#1`)
  - `#2` Pipeline: **`gpt-6.3-astra (xhigh)` → `gemini-4-neon (xhigh)` → `claude-opus-5-5 (xhigh)`** (`P1`: `8.84` Essay, `8.58` Bilingual `#1`)
  - **Budget `high`-tier (`P_opt`):** **`gpt-6.3-astra (high)` → `gemini-4-neon (high)` → `claude-opus-5-5 (high)`** (`P7`: `-22%` fresh / `-46%` output tokens vs `P1 xhigh`)
- **Bilingual piece (EN + UA for one article or page):** Always draft, edit, and Anti-AI finalize **English first** (`P2: Astra 6.3 xh → Opus 5.5 xh → Neon 4 xh`), then adapt EN → UA with `claude-fable-5-2 (xhigh)` *(or `claude-opus-5-5 xhigh` strictly 3-model)*, then run the final UA Anti-AI + 1:1 EN↔UA parity gate on `claude-opus-5-5 (xhigh)` *(or `gemini-4-neon xhigh` with explicit UA lexical lock when `Opus` adapted)*.
- **Standalone / Direct Bilingual Ukrainian copy:**
  - `#1` (3-model): **`gpt-6.3-astra (xhigh)` → `gemini-4-neon (xhigh)` *(+ UA lexical ban list)* → `claude-opus-5-5 (xhigh)`** (`P1`: `8.58`) or **`P2: Astra(xh) → Opus(xh) → Neon(xh)`** (`8.56`, `-16%` fresh)
  - `#2` (with Fable): **`gpt-6.3-astra (xhigh)` → `claude-fable-5-2 (xhigh)` → `claude-opus-5-5 (xhigh)`** (`8.56` Dec 2)
- **Solo Anti-AI Roast specialist (1-pass audit on an existing draft):**
  - `#1`: **`gpt-6.3-astra (xhigh)`** (`8.70` `#1` solo 1C, LOFO `8.39`, `23k` fresh — overturned Dec 2 solo over-drying).
  - `#2`: **`claude-opus-5-5 (high)`** (`8.34`, `-43%` fresh / `-77%` output vs `opus-xhigh 8.29`) or **`gemini-4-neon (xhigh)`** (`8.21`, Stage 3 champion inside `P2`).

### 2. Rich Confluence Architecture Docs (HLS / ADR + Mermaid)

- `#1` Pipeline (Distributed-Systems Rigor & Mermaid): **`claude-opus-5-5 (xhigh)` → `gemini-4-neon (xhigh)` → `gpt-6.3-astra (xhigh)`** (`P3`: `9.07`, `#1` Rigor `9.27`, `#1` Mermaid `9.37`)
- `#2` Pipeline (Confluence Layout & SA Voice): **`gpt-6.3-astra (xhigh)` → `claude-opus-5-5 (xhigh)` → `gemini-4-neon (xhigh)`** (`P2`: `8.96`, `#1` Layout `9.10`, `#1` Voice `8.93`, `#1` under both Opus & Neon)
- **Three-family rule (`W ≠ E ≠ A`):** Keep three distinct families for high-stakes HLS/ADR specs. If the required Codex slot (`gpt-6.3-astra xhigh`) is unavailable, stop and report it.
- **Confluence Anti-AI / Final Gate specialist:**
  - `#1`: **`gpt-6.3-astra (xhigh)`** — catches async, write-amplification, idempotency, SLA-boundary, and rollback race conditions (`9.27` Rigor). Preserve layout tables and prose rhythm.
  - `#2`: **`gemini-4-neon (xhigh)`** (`P2` `#1` Layout `9.10` & Voice `8.93`) or **`claude-opus-5-5 (xhigh)`** — maintains smooth SA voice and catches Mermaid/Say-Everything-Once defects.
- **Upgrading Existing Confluence Docs (Refactor Mode):**
  - **Group 1 (Flagship HLS / ADR / Contract / Migration / Analysis):** **`gpt-6.3-astra (xhigh)`** *(Stage 1 read-only technical rigor audit)* → **`gemini-4-neon (xhigh)`** *(Stage 2 weaves Stage 1 findings + Confluence layout/tables/chips/typography)* → **`claude-opus-5-5 (xhigh)`** *(Stage 3 Mode B Anti-AI voice & anti-over-drying final apply)*.
  - **Group 2 (Operational / WBS / Matrix / Open Questions / Roadmap / Register):** **`gemini-4-neon (xhigh)`** → **`claude-opus-5-5 (xhigh)`**.
  - **Blind 5-Axis Evaluation Gate (Before & After):** Run isolated fresh **`gemini-4-neon (xhigh)`** read-only judge sessions (or a 3-family blind panel when benchmarking same-family chains; never reading `*_backup` files) scoring `0.25*Voice + 0.25*Layout + 0.20*SEO + 0.20*Rigor + 0.10*Typo` (7.0 = decent corporate doc, 8.5 = strong Deus Voice, 9.5+ = near-flawless). Ship at `≥ 9.0/10`, cap re-check loops at 1–2 rounds, and roll over the parent orchestrator thread every 1–2 batches (`~30–35%` context).

### Mixed-route constraints (2026-12-13)

1. **Living prose Stage 3 guardrail:** Never put `gpt-6.3-astra` at **Stage 3 Final Gate** on another model's living prose (`P3`/`P6` finish `#7–#8` on both prose tracks because Stage-3 Astra compresses warm prose into imperative clauses). Reserve Stage-3 `Astra (xhigh)` for **Confluence HLS/ADR** (`P3 #1`) or standalone 1-pass Anti-AI (`1C #1`).
2. **Never `E = A` (same-model edit blindness) or `W = A` on high-stakes specs (author blindness):** `Fable → Fable` finished dead last (`7.57–7.89`), `Opus → Neon → fresh Opus` lost `-1.40` on distributed-systems rigor (`8.56` vs `9.03`), and `P0 Astra³` lost to 3-family chains across all 3 genres despite Astra sweeping all 3 solo roles. Use 3 distinct families (`W ≠ E ≠ A`) on flagship specs.
3. **Effort-tier discipline:** Use `xhigh` for flagship 3-stage pipelines (`P2`/`P3`/`P1`); `high` is viable for solo `Astra` Writer/Editor (`8.92`/`8.78`), solo `Opus` Anti-AI (`8.34`, `-43%` fresh), and budget `P7 (high/high/high)` (`-22%` fresh / `-46%` output). Never drop `Opus` or `Neon` to `medium` (`-0.43` to `-0.61`).
4. **Never let `Neon` edit Ukrainian without a lexical ban list:** unguarded `Neon` silently formalizes `мердж → злиття` and `ревʼю → огляд`.
5. **Blind panel on self-family chains:** Every model family exhibits `+0.56` to `+1.55` blind self-family bias (`J1 Astra` ranked `P0 Astra³` `#1` on 3/3 tracks while `Opus` and `Neon` placed it `#4–#7`). Never evaluate a same-family chain with its own judge alone.
6. **No Solo Rewrites / Follow-Up Edit Inertia Trap (2026-12-08):** Never let the coordinator model rewrite tone, reshape sections, add subsections, or write ~80+ word follow-up additions directly inline in the parent thread after a multi-model run. Direct coordinator edits stop strictly at typos or 1–2 factual sentences; larger follow-up edits must update the spec and re-enter the full isolated 3-stage pipeline (`P2` / `P3`, plus `Fable xhigh EN→UA → Opus xhigh parity` if bilingual) — never skip the `Editor` stage.

---

## Two Operating Modes

### Mode A — Audit Only (Read-Only Roast)
Use when reviewing an existing repo, article, or Confluence draft before deciding what to edit. Return **no numeric self-scores**; return strictly:
1. **`KILL IMMEDIATELY` (Hard AI tells / calques / factual errors / broken Mermaid):** `file:line` · verbatim quote · 1-line reason · direct human replacement (UA + EN if bilingual).
2. **`HUMANIZE / TIGHTEN` (Subtle templates, stiffness, repetition, EN↔UA drift):** compact table or bullets with concrete rewrites.
3. **`PASSES THE HUMAN TEST` (2–4 living lines NOT to touch):** explicitly locks strong human voice so downstream edits do not over-dry it.
4. **`SYNC & FACT CHECK`:** verify verbatim parity between canonical Markdown and site content (if applicable), zero invented stats/clients, and strict EN↔UA factual alignment.
5. **`GRILL-ME FRONTIER` (2–4 real editorial trade-offs):** use `grilling` format (`Q1` + recommended answer) only for genuine human taste calls.

### Mode B — Roast + Surgical Final Apply (Stage 3 Pipeline Gate)
Use as the closing step of a 3-stage pipeline. Return **exact two sections**:
1. **`## Anti-AI Roast Findings`** — high-confidence fixes applied + 1–2 genuinely human lines left untouched.
2. **`## Final Publication-Ready Copy`** — clean final document applying **ONLY** high-confidence fixes.

---

## Anti-AI Detection Checklist

### 1. Universal AI Tells (Kill on Sight)
- **Contrastive rhetorical templates:** *"Not X — it's Y"*, *"It's not about X, it's about Y"*, *"X isn't Y; it's Z"* (especially repeated across sections).
- **Theatrical mic-drop kickers & prophecies:** *"Models will keep changing. X will outlast them."*, *"Verify first, trust second."*, *"Speed becomes future debt."*, *"Hope is not a strategy."*, *"It usually isn't."* standing alone as a dramatic punchline.
- **LinkedIn / consultant sludge:** *"mission-critical"*, *"driving engineering discipline"*, *"enterprise-grade resilience"*, *"seamless scalability"*, *"unlock agility"*, *"stakeholder alignment"*, *"holistic approach"*, *"I used to think X. Then production humbled me."*
- **Fake symmetry & rule-of-three padding:** identical 3-paragraph grids across every section, forced three-adjective strings, or repeating a table's contents in adjacent prose (**Say Everything Once**).
- **Punctuation & backtick hygiene:** avoid gratuitous em-dashes in titles/leads; use backticks **only** for literal commands, paths, SQL/code identifiers, and flags — never for ordinary numbers, percentages, durations, model names, or product names.
- **Solo-hero bias:** real systems are built, migrated, and run by teams; credit teams honestly and avoid blaming unnamed "juniors".

### 2. Ukrainian Lexical Lock (Mandatory on Every UA Run)
- **Use natural team Ukrainian:** `мердж`, `ревʼю`, `новий чат`, `коміт`, `пуш`, `PR`, `зміни в коді`, `надійність`, `перевірки`.
- **Kill stiff officialese & English calques:**
  - `злиття` → `мердж`
  - `огляд` (for PR/architecture review) → `ревʼю`
  - `сесія` / `чиста сесія` → `чат` / `новий чат`
  - `парк застосунків` → `десятки систем` / `50+ застосунків`
  - `інваріанти даних`, `реальне тертя`, `дозволи на завершення`, `випускаю diff`, `сильнішими щокварталу`, `показна згода`, `спека` (false friend for *spec* → `специфікація`)
  - Generic anglicisms for glue words: `дефолтом` → `за замовчуванням`, `фікс` → `виправлення`, `харнес` → `середовище`, `скоуп` → `обсяг / межі`.
- **EN↔UA Parity Check:** verify neither version drops qualifiers (`complex` vs `major`, `a human on the team` vs vague `someone`), adds hedges (`may`), or shifts meaning/tone.

### 3. Confluence HLS / ADR & Mermaid Gate (When Auditing Architecture Docs)
- **First screen:** compact metadata strip with consistent uppercase chips (`[PROPOSED]`, `[PHASE 1]`, `[OWNER: ...]`), short TOC/jump strip if long, decision-first callout ≤ 5 lines.
- **Tables:** 2–5 columns, concise scannable cells (no paragraph walls), quantitative ADR flip conditions, explicit `Known / Assumed / Open / Deferred / Out of Scope` separation (never collapse all 5 epistemic states into one overloaded table).
- **Mermaid 10+ safety:**
  - Quote every node/edge label containing parentheses, brackets, colons, or slashes (`id["Label (extra)"]`).
  - Zero HTML tags inside labels (`<br/>`, `<b>`).
  - Never start a Mermaid edge label with `1)` or `2)` (Mermaid 10+ interprets it as a Markdown ordered list and throws `Unsupported markdown: list` — use `Step 1:` / `Step 2:`).
  - Explicit trust boundaries, named team owners, happy path AND retry/DLQ/replay arrows.
- **Distributed-systems honesty:** never claim "exactly-once delivery" across HTTP webhooks or EventBridge/SQS; state at-least-once + idempotent consumers and admit the HTTP response-loss boundary openly.
- **Confluence Cloud Storage XHTML & Diagram Hygiene (Mandatory Pre-Publish Checks):**
  - Parse-validate generated XML (`ET.fromstring('<root xmlns:ac="ac" xmlns:ri="ri">' + xml + '</root>')`), assert `100%` of `<table>` tags carry `data-layout="full-width"`, assert zero raw `&nbsp;` (use `&#160;`), zero double-escaped `&amp;amp;`, zero `**` inside `<code>`, and zero `<code><a ` around issue links.
  - **Confluence Cloud Fabric anchor safety:** emit `<ac:structured-macro ac:name="anchor">` immediately **before** `<h2>`/`<h3>`, never nested inside heading tags (Fabric strips/hoists macros inside headings and breaks jump strips).
  - **Zero tool/model leakage:** never include AI model or tool names in Confluence version comments, generator docstrings, or HTML `<meta>` tags.
  - **Diagram & live-code parity:** inspect embedded PNG diagrams against updated prose (re-export and inspect by eye if stale) and verify claims about repository schemas/tables against live source code before publishing.

---

## Anti-Over-Drying Guardrail (Non-Negotiable)

Killing AI sludge must **never** turn living prose into a dry, choppy bullet manual:
- **Preserve** concrete stories, dry understated humor, candid confessions (*«Де моя дисципліна досі кульгає»*, Thursday pizza before a Friday incident, rejecting 4 redesigns, *"«з вигляду нормально» не рахується"*).
- **Do NOT** flag authentic self-criticism as "staged humility" or rewrite flowing 15–20 word sentences into abrupt 8-word imperative commands.
- Apply **only high-confidence fixes**. If a sentence already reads like a calm, sharp senior architect speaking plainly to peers, leave it untouched.
