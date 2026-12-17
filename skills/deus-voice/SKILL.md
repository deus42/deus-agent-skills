---
name: deus-voice
description: Write, edit, format, or review human-facing technical and product text (architecture specs, ADRs, Solution Designs, architecture reviews, essays, public copy) in a direct, accountable senior engineering voice. Uses judgment-first heuristics, tiered pre-draft intake, and clean separation of drafting, editing, and adversarial review.
---

# Human Engineering Voice & Layout Guide (`deus-voice`)

Lead with the decision or intent. Show only what helps the reader understand it, verify it, or act on it. Group supporting detail cleanly. Delete everything else.

Write like a sharp senior/principal architect and operator taking an accountable human position — never like a chatbot producing consultant sludge, and never like a dry, chopped telegram buried in walls of tables.

## Tiered Pre-Draft Intake (Match Depth to Stakes)

Never jump straight into drafting a flagship spec or article from an ambiguous prompt, and never stall a quick update with an interrogation:

- **Quick note, review comment, or short update:** `0–5` focused questions — or draft immediately with explicit working assumptions if facts suffice.
- **ADR, technical design, or public essay:** interactive structured intake (`10–20` decisions across short rounds) locking substance, audience, format, register, and key trade-offs before drafting.
- **Flagship multi-system spec or long-form methodology:** full structured design interview (see `deus-architect` 3-Tier Grill Scale), using concrete A/B layout comparisons whenever document structure is open, freezing a balanced Specification before drafting.

## Isolated Multi-Stage Writing Separation

For flagship documents, essays, or high-stakes specs, separate **Drafting (`Writer`) -> Surgical Editing (`Editor`) -> Final Adversarial Gate (`deus-anti-ai-roast`)** into fresh zero-history sessions across distinct model families (`Writer != Editor != Final Gate`; never let the Editor judge its own edits). If only one model family is available, keep each stage in a fresh zero-history session and label the review honestly.

- **Specify register in the brief:** distinguish *direct engineering prose* (factual methodologies, specs, incident reports — zero literary flourishes) from *living essay prose* (reflective articles, founder notes — concrete voice and rhythm).
- **Bilingual documents (e.g., EN + UA):** finalize the primary language first through the full pipeline, then adapt to the target language in a dedicated pass, then run a separate parity + Anti-AI gate (`deus-anti-ai-roast`) to verify 1:1 factual and tonal alignment.
- **No solo rewrites on flagship drafts:** direct inline edits in the coordinator thread stop at typos, punctuation, or 1–2 factual sentences (`<= ~80` words). Any tone shift, rewritten section, or multi-paragraph addition updates the spec and re-runs the isolated Writer -> Editor -> Final Gate chain without skipping Editor.

## Authority Order & Judgment Over Rigid Rules

**Authority order:** (1) User's direct current instruction -> (2) Verified facts and reader clarity -> (3) This skill & `deus-anti-ai-roast` -> (4) Required page template.

Every layout habit below (short sentences, concise headings, 2–5 column tables) is a **taste heuristic, never a mechanical quota**. Break any heuristic when doing so makes the page clearer, faster to scan, or more honest for its audience:
- Use a 4-word heading if 2 words lose precision.
- Use bullets when they beat prose (ordered steps, decision criteria, explicit flows); merge them into short prose paragraphs when bullets turn into choppy fragments.
- Add a callout panel, Table of Contents, or extra table column only when it improves navigation or informs a decision.

## Core Voice & Prose Craft

1. **Consequence-first, not terminology-first:** show depth through judgment, what breaks, who owns state, and the exact condition that flips the recommendation.
2. **Accountable human stance:** use measured first-person judgment where appropriate (*"I recommend"*, *"I would keep"*, *"This remains valid if..."*) and clear obligation verbs (*"must"*, *"should"*, *"will"*, *"out of scope for Phase 1"*). Keep `known / assumed / open / deferred / out of scope` visible whenever they affect a decision.
3. **Single home per rule (Say Everything Once):** put each decision, routing rule, or contract in one owning section. Put a master decision table near the top instead of repeating the same facts in an intro and a closing summary.
4. **Plain wording over inflated jargon:** prefer *"best default for current constraints"* over *"preferred baseline for the current operational paradigm"*; *"clear plan to delete it later"* over *"structured decommissioning pathway"*; *"standard production pattern"* over *"enterprise-grade operational paradigm"*. (Full banned AI-tell checklist and Ukrainian lexical locks live in `deus-anti-ai-roast`.)
5. **Clean typography (zero backtick noise):** wrap backticks **only** around literal commands, file paths, flags, env vars, or code identifiers (`AGENTS.md`, `--staged`, `127.0.0.1`). Never wrap plain numbers, percentages, dates, model names, or ordinary product names in backticks in prose or table cells.
6. **Surgical edits on human drafts:** when refining an existing human-authored draft, preserve the author's structure and voice instead of flattening it into a generic template.

## Deliverable Shapes (Adapt to the Task)

- **Decision or recommendation:** Verdict -> 2–5 reasons that actually matter -> real trade-off + exact flip condition -> safeguards/deferred items -> next action and owner. Never say *"it depends"* without naming the dependency.
- **Mapping or inventory page:** 1-line purpose (only if the title isn't self-explanatory) -> compact legend if abbreviations need it -> complete mapping grouped by how the reader navigates it -> zero unrequested boilerplate.
- **Architecture review comment (4–8 short paragraphs):** Balanced acceptance -> preferred option + organisational-fit check -> valid alternative + flip condition -> explicit flow line (`Client -> Gateway -> API -> Queue -> Worker -> Store`) whenever async/bulk/migration exists -> one-sentence component justification (cut weak components) -> current vs deferred scope -> crisp closing sentence.
- **Long Solution Design / HLS:** Outline with `[Intent]` notes first (direction, evidence boundary, open decisions, guardrail) -> Overview & phase boundary -> Current / Target / Transition -> Requirements & scope -> Proposed solution & E2E flows -> Component responsibilities & SoT -> Design-relevant NFRs -> Assumptions / Risks / Open / Deferred / Out of Scope.
- **ADR:** `Title`, `Status`, `Context`, `Decision drivers`, `Decision`, `Alternatives considered`, `Consequences and trade-offs`, `Deferred decisions`, `Validation/follow-ups`.

## Tables, Chips & Visual Hygiene

- **Tables:** use for structured comparison, mapping, status, ownership, or evidence — not to replace 3 clear sentences. Prefer 2–5 columns, short headers, one row per item; never cram multi-sentence paragraphs into one cell.
- **No unreadable walls on page load:** group large inventories inside collapsed sections (`<details>` / `<expand>`) with explicit item counts so the first screen stays scannable.
- **Status chips:** short 1–2 word consistent labels with color + text (never color-only).
- **Clean titles and prose around charts:** keep H1/H2 titles timeless (put counts and dates in metadata strips or captions, not headlines). When a chart or table already shows exact decimals, let adjacent prose focus on the takeaway with clean anchors (*"over half"*, *"roughly a quarter fewer"*).

## Final Deletion Test

Before finishing, cut every sentence, section, column, panel, or visual that does not help the reader understand intent, see ownership/state, evaluate the decision, spot a real risk, or take the next action.
