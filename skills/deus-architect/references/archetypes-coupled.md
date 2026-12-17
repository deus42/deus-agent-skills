# Coupled Operational SA Artifacts & Cross-Link Synchronization

## Contents
1. [Why Coupled Artifacts Exist](#1-why-coupled-artifacts-exist)
2. [Solution Register](#2-solution-register)
3. [Open Questions (Unified 8-Column Format)](#3-open-questions-unified-8-column-format)
4. [Zero-FRD Traceability Chain & BRD-to-Epic Matrix](#4-zero-frd-traceability-chain--brd-to-epic-matrix)
5. [WBS, Capacity & Consolidated Program Roadmap](#5-wbs-capacity--consolidated-program-roadmap)
6. [Cross-Link Hygiene & Coupled-Baseline Sync Gate](#6-cross-link-hygiene--coupled-baseline-sync-gate)

---

## 1. Why Coupled Artifacts Exist

Pure Stakeholder Solution Designs stay clean, scannable, and evergreen **only because** delivery calendars, open-question triage, ticket tracking, and BRD traceability live in dedicated companion pages. Never shove operational governance back into an SD; route each concern to its owning artifact below.

| Concern | Owning Artifact | Never Duplicate Into |
| --- | --- | --- |
| Architectural mechanics, system deltas, lifecycles | Pure Stakeholder SD / HLS | WBS, OQ |
| Exact JSON schemas, field casing, auth/timeouts | Payload & Event Contract | Pure SD |
| Decisions, assumptions, live code/doc/ticket gaps | Solution Register | Pure SD |
| Unresolved stakeholder questions & answers | Open Questions | Pure SD |
| Business rules (`BRD-##`) | Business Requirements (business-owned) | SD scope grids |
| `BRD-##` ↔ SD § ↔ WBS ↔ Draft Epics | Functional Breakdown & Traceability Matrix | Separate FRD |
| Effort, FTE capacity, sprint/release calendar, sign-off gates | WBS & Consolidated Program Roadmap | Pure SD |

---

## 2. Solution Register

The single normalized source of truth backing Open Questions, Gap Analysis, and program tracking.

### Structure & First-Screen Hygiene
- **Top of page (expanded):**
  1. One-sentence intro (no walls of context).
  2. **Known Gaps (Confluence, Issue Tracker & Code)** — placed FIRST so leadership immediately sees active conflicts; every row starts with `Decided (ROW-ID): ...` or `Not decided (ROW-ID): ...` and cites its gap kind (`references/system-playbooks.md`).
  3. **Active Open Questions & Assumptions** grouped by primary platform with color-coded platform chips.
- **Collapsed (`<expand>` with counts):**
  - Settled / Closed rows archive.
  - Outdated/superseded companion pages list.
  - Legend, acronym dictionary, and key notation table (`Key | Meaning | Document`).
- **Row Model Rules:**
  - `Type`: `Decision` or `Gap / Question`.
  - `Status`: Decision = `Open` / `Assumption` / `Agreed`; Gap/Question = `Open` / `Closed`. Never leave `"working"`; remove superseded rows and note the replacement.
  - **Never merge distinct commercial models** (e.g., prepaid seat-pool vs postpaid usage-billed models) onto one row; shared mechanics use `"All models"`.
  - Keep internal working codes out of rendered prose; cite canonical IDs (`AD-##`, `GQ-##`, `BRD-##`, `CR-##`) in ID/Source columns only.
  - Enforce automated acronym/dead-link validation (fail build if any referenced ID or acronym is undefined).

---

## 3. Open Questions (Unified 8-Column Format)

An Open Questions page is a **decision-closing Q&A surface**, not a project-tracking dump. Keep all questions for an initiative on **one** page (update in place rather than spawning duplicate Q&A pages).

### Canonical 8-Column Schema
`ID | Question | Critical for SD | SD Section | Owner (prelim.) | Where It Stands | SA Proposal | Answer`

- **Critical for SD chips:** `MUST ANSWER` (`Red`) · `NICE TO ANSWER` (`Yellow`) · `NOT CRITICAL` (`Grey`).
- **SA Proposal (default on every row, `#e3fcef` cell fill):** One assertive, plain-language recommendation sentence per row across **all teams (including Finance)** by default. Only omit SA proposals from a separate Finance-facing export if stakeholders explicitly ask for bare questions on a given call.
- **Answer (`#deebff` cell fill):** Left blank while open; when answered, **keep the canonical row in its own table** (placed after open rows in that section, never duplicated into a second archive table), flip `Where It Stands` to green `ANSWERED`, preserve the original SA proposal for auditability, and fill the blue Answer cell in place.
- **Section Progression:**
  1. `§1 Must-Answer / Blocking Questions` (expanded).
  2. `§2 Other Open Questions` (expanded, grouped with `#f4f5f7` full-width band rows).
  3. `§3 Domain-Specific Consolidated View` (optional roll-up linking back to canonical row IDs above without duplicating full rows).
  4. `§4 Decided Summary` (compact 1-line-per-topic decision index linking back to the canonical `ANSWERED` rows in `§1–§2`, collapsed in `<expand>` once large).
- **Wording Discipline:** Short plain question (~10 words), 1-line context, options formatted `A: pro, con. B: pro, con.`, 1-sentence proposal.
- **Never Drop Tables or Columns to Shorten:** Shorten verbose cell prose instead; keep the 8-column contract intact. Omit `Depends on / Unblocks`, needed-by dates, ticket keys inside question text, `NEW` badges, and cover-page clutter.

---

## 4. Zero-FRD Traceability Chain & BRD-to-Epic Matrix

Eliminate redundant Functional Requirements Documents (FRDs) with a 5-hop machine-verifiable chain:

```text
Business Requirements (BRD-01..N)
  ├── 1. Pure SD (§1.2 Core Decisions)     ──► single-line decision summary + 1 link to BRD (no raw IDs in prose)
  ├── 2. Traceability Matrix (§2 BRD rows) ──► BRD status + tech check | Owner | SD § | WBS | Systems | Delta | Epic handles
  ├── 3. Bidirectional Parity Assert       ──► {(BRD_ID, Epic_ID) from §1 Epic "Covers"} == {(BRD_ID, Epic_ID) from §2 BRD "Draft Stories"}
  ├── 4. WBS & Effort Envelope             ──► Epics map 1:1 to WBS workstreams (Dev + QA person-days + SP crosswalk)
  └── 5. Live Issue Tracker                ──► Tickets created AFTER design/board approval; live JQL status sync
```

- **Small single-feature SDs:** Collapse hops 2–3 into a single compact `BRD → Component → Verification` table inside the Short Technical SD.
- **Matrix First-Screen Discipline:** Keep Open/Partial BRDs expanded in `§2.1`; collapse Approved BRDs in `§2.2` (`<expand>` with count). Enforce exact headline invariants (`len(epics)`, story count, total person-days) and bidirectional set equality in the generator script.

---

## 5. WBS, Capacity & Consolidated Program Roadmap

- **WBS & Effort:** Verdict panel → `§1 WBS & Effort` (Dev / QA / Total person-days + explicit crosswalk to tactical SP/midpoint plans so leadership never confuses upper-bound Dev+QA person-days with dev-only SP) → `§2 Capacity` (explicitly separating `Known` vs `Assumed` FTE/roles) → `§3 Timeline PNG` → `§4 Risks & Slip/Flip Triggers`. Use role titles rather than named individuals in formal external WBS docs unless building a team-internal capacity schedule.
- **Team Capacity & Roadmap Rules (when scheduling named streams):**
  - Remaining SP = **work left in issue tracker** (exclude `Done`, `Cancelled`, `Ready for QA`, `In QA`, `Pending PR`, `Ready for Regression`). Mark unestimated stories with `~`.
  - One lead per stream; every build row names its people or a scoped new slot (`BE-Events-1`, never generic `"new BE"`). Cross-team dependencies go in `Depends on`, not `People`.
  - Keep detailed and high-level views aligned; give each track its own stabilization, regression, and UAT phases; never silently invent dates/SP for undecided items (label `"To decide"`).
  - For scope/prioritization line items, confirm placement item-by-item (4 items per interactive prompt) with facts (SP, status, dependencies, source placement as `(Recommended)`).
- **Consolidated Roadmap Page:** High-resolution `2×` PNG timeline (`2560×2032` from deterministic SVG) + compact phase band table + collapsed baseline index linking every live program document and version.

---

## 6. Cross-Link Hygiene & Coupled-Baseline Sync Gate

Run this gate at the end of Phase 5 before declaring any multi-document update complete:

1. **Link Stability & Integrity:**
   - Use stable numeric page-ID links (`.../viewpage.action?pageId=<id>`) for cross-space Confluence links so title edits never break references.
   - Use `<ac:link ac:anchor="...">` only against Fabric-safe anchors emitted immediately *before* headings.
   - Zero dead register IDs, zero dead ticket keys, zero `<code><a ` wrappers around issue links.
   - When renaming a heading in an SD, check and republish any Open Questions or Matrix page linking to that heading anchor.
2. **Coupled-Baseline Blast-Radius Check:**
   - Whenever a canonical event contract, field name, date, release scope, or major architectural decision changes, enumerate every sibling baseline affected (`SD`, `Contract`, `OQ`, `Register`, `WBS`, `Matrix`, `Roadmap`, `ADRs`, `Migration`, `Analysis`, `STATUS.md`).
   - Update affected baselines in **one synchronized bundle** (or present an exact file-by-file sync diff plan if sibling pages are outside current authorization).
3. **Program Alignment Gate (`>= 3` Coupled Docs):**
   - Once a program reaches 3 or more coupled Confluence documents, create or maintain a deterministic `verify_<program>_alignment.py` script checking:
     - Canonical event/route names & retired-name bans;
     - Diagram freshness (`png.mtime >= py.mtime`) & diagram registry ID parity;
     - Calendar & numeric effort parity across roadmap, WBS, and source spreadsheets;
     - Cross-doc `VERSION` parity across all companion pages and `STATUS.md`;
     - `validate_confluence_xml.py` across every generated XML artifact.
