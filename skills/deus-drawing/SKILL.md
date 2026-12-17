---
name: deus-drawing
description: Architecture diagram design system, 10 hard diagram laws, and code-first vector authoring workflow for cloud topologies, integrations, network boundaries, and process flows. Visual counterpart of deus-voice for docs, with progressive-disclosure references for the 10 Diagram Laws and optional Lucid MCP Standard Import primitives.
---

# Architecture Diagram Pattern Language (`deus-drawing`)

Every diagram in a project or document set must look like one disciplined architect drew it — reviewers should never detect a different visual hand between two pages. This skill defines the core visual pattern language; read [references/laws.md](references/laws.md) for the 10 hard diagram laws and [references/lucid-primitives.md](references/lucid-primitives.md) when authoring via Lucid MCP.

## The Two Dialects — Pick by Subject, Never Mix

1. **Vendor-icon cloud architecture** (topologies, integrations, network boundaries, current/target states): official cloud shape-library icons inside transparent brand-color frames; elbow connectors; semantic line styles; clean raster logos for non-catalog products. Default for infrastructure and integration diagrams.
2. **Semantic card flow** (concept, product, or process flows): pastel family cards (soft fill + saturated same-hue stroke + dark same-hue text), straight thin lines, step numbers inside titles, formal swatch legend. Default for product or workflow logic where cloud icons would be visual noise.

When extending an existing diagram set, the set's established visual system (palette, chips, legend, frame geometry) overrides personal defaults — consistency across sibling diagrams comes first.

## Pattern DNA

### Ink and Typography
- **Universal ink `#3A414A`:** icon strokes (`1 px`), neutral edges (`1 px`), icon title text.
- **Edge labels:** bold `#333333`, concise 1–4 words, verb/protocol/payload-precise (`OIDC Auth Code + PKCE`, `mTLS`, `POST /orders`, `Async event`). Every runtime connector carries a clear label placed free of borders and shapes; omit labels only on legend-defined visual ties.
- **Card-layer gray `#5E5E5E`:** white-card borders (`3 px`), flow edges (`2 px`).
- **Font scale:** `10 pt` base (icon titles, captions), `8 pt` dense detail, `12 pt` zone/page titles, `9 pt / 7 pt` card header/body, `15–20 pt` mega-titles, `5 pt` micro-captions.
- **Bold is semantic, never decorative:** use bold on edge labels, frame/zone titles, and card headers; never bold icon titles.

### Frames and Trust Zones
- **Cloud boundaries:** vendor-native container shapes, transparent fill, brand stroke `2 px`, matching title color (`#0E76D4` Azure, `#232F3E` AWS, `#248814` VPC).
- **Subnet tinting:** same hue at ~13% alpha fill (hex suffix `22`) with `0 px` border.
- **Nesting hierarchy:** encode depth with stroke pattern (`solid -> dashed -> dotted` inward) and stroke width (`1 -> 2 -> 3`), not rainbow colors.
- **Neutral domain grouping:** transparent frame, indigo `#3B48CC` `2 px`, bold title.
- **Zone emphasis:** flat pastel container `0 px` (`#FFEBEE` warning/external bridge, `#ECEFF1` facade/adapter layer, `#E3FAE3` scope highlight with pinned bold label).

### Icons and Products
- **Official vendor libraries only:** canonical `120×120` icons with `10 pt` label underneath; never approximate cloud services with plain boxes.
- **Non-catalog products** (API gateways, SaaS platforms, ERPs): borderless raster logo (`100–400 px`) or standardized styled card naming the exact runtime plane.
- **Concrete names on every face:** use real system names, hostnames, or resource names — never vague labels like `Event bus` or `Backend`.

### Canonical Connector Semantics (Single Source of Truth)
- **Routing:** elbow connectors, corner rounding `12`, destination arrowhead only (bidirectional only for genuinely two-way runtime links; headless for identity trust ties).
- **Line semantics (identical across `SKILL.md`, `laws.md`, and `lucid-primitives.md`):**
  - `solid` (`3 px`) = primary runtime request or data flow (color-coded by caller/trust lane)
  - `solid` (`2 px`) = same-application direct internal call
  - `dashed` (`2 px`) = control-plane config, auth/token exchange, rollback path, or headless identity trust tie
  - `dotted` (`3 px`) = async telemetry / observability (target or secondary)
  - `dashdot` (`3 px`) = session state / secondary state store sync
  - `dashlongdash` (`4 px`, `#DC2626`) = denied or blocked path (paired with a `DENY` gate on the path)

### Composition and Legends
- **Landscape left-to-right narrative:** callers enter left, gateways/compute sit across the middle, data stores gravitate to the bottom row.
- **Grid & spacing:** `20 px` grid; `120 px` icons with `160–320 px` separation; `~60 px` frame padding; card column pitch `340–440 px`.
- **Mandatory bottom-left legend:** formal swatch legend explaining numbered flows, line colors/styles, component types, and reading rules. Nothing appears on the canvas that the legend cannot explain.

## Code-First Authoring Workflow

1. Read [references/laws.md](references/laws.md) (and [references/lucid-primitives.md](references/lucid-primitives.md) when targeting Lucid MCP).
2. Pick the dialect and inspect any sibling reference diagram first so frame coordinates, block widths, icon sizes, and legend layout stay consistent.
3. Generate deterministically from code (Python/Node script -> vector spec JSON or deterministic SVG) -> run an automated bounding-box containment and pairwise overlap audit -> render/export full-resolution PNG -> inspect every zone by eye -> iterate until zero clipping, zero lines through shapes, and zero label collisions.
4. Record the generator script path, diagram/document ID, and visual verification notes in the task worklog.
