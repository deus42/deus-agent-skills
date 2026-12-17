# Confluence Visual System, Diagrams & Docs-as-Code Standard

## Contents
1. [4-Layer Visual Selection Matrix](#1-4-layer-visual-selection-matrix)
2. [Confluence Page & Table Geometry](#2-confluence-page--table-geometry)
3. [6-Color UPPERCASE Status Lozenge System](#3-6-color-uppercase-status-lozenge-system)
4. [Panels, Cell Highlights & Progressive Disclosure](#4-panels-cell-highlights--progressive-disclosure)
5. [ASCII/Unicode Trees, Anchors & Cross-Link Markup](#5-asciiunicode-trees-anchors--cross-link-markup)
6. [Docs-as-Code Publishing Workflow](#6-docs-as-code-publishing-workflow)

---

## 1. 4-Layer Visual Selection Matrix

Apply with judgment: include visuals only when they reduce ambiguity, and never overload one canvas with walls of text.

| Layer | Best Used For | Mandatory Tooling & Rules |
| --- | --- | --- |
| **1. Stakeholder Diagrams** (systems, cloud topologies, E2E integrations, sequences) | Confluence SD/HLS/ADR, architecture review boards, executive PDFs | **Code-first vector diagrams** (`deus-drawing` + `references/laws.md` + `references/lucid-primitives.md`). **Mermaid is banned** for stakeholder output. Concrete system names (never generic `Event bus`), concise 1–4 word verb/payload/protocol label on every arrow, automated bbox containment/overlap audit, `use_assisted_layout=false`, full-size PNG eye inspection. Embed as full-width static attachment (`ac:width="1800"`). |
| **2. Lightweight Trees & State Flows** (entity hierarchies, identity chains, lifecycles, cart/catalog structures) | Inline inside SD/HLS sections where a bulky diagram adds noise | **Monospace ASCII/Unicode `code` blocks** (`language="text"`, strictly `<= 115` chars/line) using clean box-drawing (`├──`, `└──`, `──►`, `◄──`, `▼`). Never use prose tables for lifecycles or directional flows. |
| **3. Timelines, Roadmaps & Readiness Charts** | Migration waves, consolidated roadmaps, readiness summaries | **Deterministic SVG → 2× PNG** (e.g., `1280×1016` → `2560×2032`) uploaded as crisp full-width PNG attachment. |
| **4. Internal Markdown Drafts & Non-Lucid Projects** | Early `[Intent]` scaffolds, internal markdown repos, non-Lucid environments | **Mermaid 10+ safety rules:** quote every node/edge label containing `()[]{}:/`, zero HTML tags (`<br/>`, `<b>`), never start edge labels with `1)`/`2)` (use `Step 1:` / `Step 2:`), show trust boundaries, owners, and retry/DLQ paths. |

**Editable diagram links:** Allowed alongside PNG on internal technical pages (`Edit in Lucid`), omitted on pure stakeholder SDs so readers focus on the frozen baseline snapshot.

---

## 2. Confluence Page & Table Geometry

Smart defaults for scannable Confluence Cloud pages — override whenever a simpler shape clearly improves scan speed.

- **Full-Width Page Appearance:** Set both page properties on every published Confluence page:
  - `content-appearance-published = "full-width"`
  - `content-appearance-draft = "full-width"`
- **Full-Width Tables (100% Hard Gate):** Every `<table>` MUST carry `data-layout="full-width"` with explicit `<colgroup>` pixel widths:
```xml
<table data-layout="full-width" data-table-width="1700">
  <colgroup><col style="width: 240.0px;" /><col style="width: 1460.0px;" /></colgroup>
  <tbody>
    <tr><th><strong>Column</strong></th><th><strong>Details</strong></th></tr>
    <tr><td>...</td><td>...</td></tr>
  </tbody>
</table>
```
- **Calibrated `data-table-width` Budgets by Archetype:**
  - `1800px` — Dense analytical inventories (Solution Analysis, POC appendices).
  - `1700px` — Standard workhorse width (Pure SD, Short Tech SD, Payload Contract, WBS, Matrix, Open Questions, Roadmap).
  - `1640px` — Migration / Cutover Technical Design.
  - `1580px` — Solution Register.
  - `1460px` — ADRs.
  - `1380px` — Executive 1-Page Option Comparison.
- **Table Hygiene:** Prefer 2–5 columns (6 max only for traceability/register matrices), one row per item, short scannable phrases — never pack `domain / service / database / action` into one slash-delimited cell and never repeat prose that already sits in an adjacent table.

---

## 3. 6-Color UPPERCASE Status Lozenge System

```xml
<ac:structured-macro ac:name="status" ac:schema-version="1">
  <ac:parameter ac:name="colour">Green</ac:parameter>
  <ac:parameter ac:name="title">LOCKED</ac:parameter>
  <!-- Include only for secondary metadata chips: -->
  <ac:parameter ac:name="subtle">true</ac:parameter>
</ac:structured-macro>
```

**Rules:** Always 1–3 word **UPPERCASE** labels; consistent label + color across the page; never rely on color without text; solid (`subtle` omitted) for primary decisions/gates/severity, `subtle="true"` for secondary metadata (`OWNER: ...`, `UPDATED: ...`, live issue statuses).

| Confluence `colour` | Local PDF Preview CSS | Canonical Semantic Labels |
| --- | --- | --- |
| `Green` | `bg: #E3FCEF; fg: #006644` | `ACCEPTED`, `LOCKED`, `APPROVED`, `DECIDED`, `ACTIVE`, `DONE`, `BUILT`, `READY`, `MITIGATED`, `RECOMMENDED` |
| `Yellow` | `bg: #FFFAE6; fg: #974F0C` | `PROPOSED`, `ACCEPTED (CONDITIONAL)`, `VERIFY`, `PARTIAL`, `NICE TO ANSWER`, `MEDIUM`, `IN PROGRESS`, `ON WATCH`, `CONDITIONAL GO` |
| `Red` | `bg: #FFEBE6; fg: #BF2600` | `OPEN`, `BLOCKED`, `REJECTED`, `OVERDUE`, `MUST ANSWER`, `CRITICAL`, `HIGH`, `PRE-BUILD GATE`, `GAP`, `ON HOLD`, `DECISION NEEDED` |
| `Blue` | `bg: #DEEBFF; fg: #0747A6` | `V0.X` (doc version), `IN REVIEW`, `BASELINE`, `TECHNICAL DESIGN`, `CANONICAL`, `TICKETED`, `IN QA`, `UPDATE` |
| `Purple` | `bg: #EAE6FF; fg: #403294` | `PHASE 1`, `READY FOR QA`, `READY FOR REGRESSION`, `TO VERIFY`, `UPDATE TICKET` |
| `Grey` | `bg: #EBECF0; fg: #172B4D` | `OWNER: ...`, `UPDATED: ...`, `DEFERRED`, `NOT SELECTED`, `SUPERSEDED`, `NOT CRITICAL`, `NOT STARTED`, `CLOSED`, `SHARED` |

---

## 4. Panels, Cell Highlights & Progressive Disclosure

### Callout Panels
```xml
<ac:structured-macro ac:name="info" ac:schema-version="1">
  <ac:rich-text-body><p>...</p></ac:rich-text-body>
</ac:structured-macro>
```
- `info`: First-screen decision summary or solution delta (`<= 5` lines).
- `note`: Global delivery/idempotency rules, readiness verdict with caveats, or accepted risks.
- `warning`: Hard blockers and escalations only.

### Semantic Cell Highlights (`data-highlight-colour`)
- `#e3fcef` — SA proposal cell (Open Questions).
- `#deebff` — Confirmed answer cell (Open Questions).
- `#f4f5f7` — Full-width section divider band (`<td colspan="N" data-highlight-colour="#f4f5f7"><strong>...</strong></td>`) and PDF `<th>` background.
- `#ffebe6` — Active open blocker cell highlight (Solution Register).
- `#fffae6` — Unverified assumption cell highlight (Solution Register).
- `style="color: rgb(107,119,140);"` — Muted inline sub-metadata.

### Progressive Disclosure (`<expand>`)
Keep active decisions, open blockers, core schemas, and primary flows **expanded on first screen**. Collapse reference links, settled archives, metadata fields, and deep code/ticket inventories inside `<expand>` with explicit item counts in the title:
```xml
<ac:structured-macro ac:name="expand" ac:schema-version="1">
  <ac:parameter ac:name="title">Appendix — Companion References (12 links)</ac:parameter>
  <ac:rich-text-body>...</ac:rich-text-body>
</ac:structured-macro>
```

---

## 5. ASCII/Unicode Trees, Anchors & Cross-Link Markup

### Monospace Hierarchy / State-Flow Trees
Wrap inside `code` macro (`language="text"`, `<= 115` chars/line):
```xml
<ac:structured-macro ac:name="code" ac:schema-version="1">
  <ac:parameter ac:name="language">text</ac:parameter>
  <ac:plain-text-body><![CDATA[Identity & Entitlement Chain
├── 1. External IdP sign-in  ──► verified userId + primary email
├── 2. Domain verification   ──► proves organization membership (work email not stored)
└── 3. Consent & assignment  ──► links verified userId before entitlement grant]]></ac:plain-text-body>
</ac:structured-macro>
```

### Navigation & Fabric-Safe Anchors (Hard Gate)
- Long narrative pages (SD, Migration, Analysis): `<ac:structured-macro ac:name="toc" ac:schema-version="1"><ac:parameter ac:name="minLevel">1</ac:parameter><ac:parameter ac:name="maxLevel">2</ac:parameter></ac:structured-macro>`.
- Compact decision/reference pages (ADR, Contract, WBS, Matrix, OQ, Short Tech SD): 1-line **Jump to:** strip separated by `&#160;·&#160;`.
- **Confluence Cloud Fabric Anchor Law:** Always emit `<ac:structured-macro ac:name="anchor" ac:schema-version="1"><ac:parameter ac:name="">sec-1</ac:parameter></ac:structured-macro>` immediately **before** `<h2>`/`<h3>`, **never nested inside a heading tag** (Fabric strips/hoists nested macros and breaks jump links).
- **Space & Entity Rules:** Never use raw `&nbsp;` (always `&#160;`); never double-escape (`&amp;amp;`); never wrap links in `<code><a `; use Unicode `→`, `≤`, `≥`, `×` instead of ASCII `->`, `<=`, `>=`.

### Cross-Links & Issue Links
- Cross-space Confluence link (title-rename immune): `<a href="https://<host>/wiki/pages/viewpage.action?pageId=<id>">Title</a>`.
- Plain issue-tracker link (no heavy Jira macro): `<a href="https://<host>/browse/KEY-123">KEY-123</a>` optionally followed by a `subtle="true"` status lozenge fetched live at build time.

---

## 6. Docs-as-Code Publishing Workflow

Default path for every new or refactored Confluence architectural page:

1. **Author Generator:** Build deterministic `build_<slug>.py` emitting clean Storage XHTML (`out/<slug>.xml`) plus optional local A4 landscape HTML/PDF preview (`@page { size: A4 landscape; margin: 12mm 16mm }`).
2. **Backup:** Copy existing generator/data file to `*_backup.*` before edits.
3. **Deterministic Validation Gate (exit 0):** Run `scripts/validate_confluence_xml.py out/<slug>.xml --advisory` + any program alignment script (`verify_*_alignment.py`) + diagram geometry/freshness checks.
4. **Local Visual Preview:** Render PDF/HTML preview and verify tables, ASCII trees, diagrams, and page flow by eye.
5. **Publish Safety Gate:** Check open inline comments on target page, get explicit user OK, publish via API helper (`update_page` + `set_full_width` + `attach` for PNGs). Never put AI model or tool names in version comments.
6. **Live Readback:** Inspect the live published page (width property, zero broken links, all attachments rendered, zero macro errors) before declaring done.
