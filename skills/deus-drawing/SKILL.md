---
name: deus-drawing
description: Architecture diagram design system and visual pattern language for creating, redesigning, reviewing, or fixing cloud architecture, network topology, integration, or concept flow diagrams. Visual counterpart of deus-voice for docs. Pairs with diagram-constitution for hard laws, Lucid MCP Standard Import primitives, and zero-collision deterministic authoring.
---

# Deus Drawing — Architecture Diagram Pattern Language

Every diagram in a project or document set must look like one disciplined architect drew it — reviewers should never detect a different visual hand between two diagrams. This skill defines the visual pattern language; the 10 hard laws, exact Lucid classNames, palette constants, and Standard Import gotchas live in the companion skill `diagram-constitution` (read its `SKILL.md` + `PRIMITIVES.md` before authoring).

## The Two Dialects — Pick by Subject, Never Mix

1. **Vendor-icon cloud architecture** (topologies, integrations, network boundaries, current/target states): official AWS/Azure/GCP shape-library icons inside transparent brand-color frames; elbow connectors; dash-encoded semantics; clean raster logos for non-catalog products. Default for anything infrastructure- or integration-shaped.
2. **Semantic card flow** (concept, product, or process flows): pastel family cards (soft fill + saturated same-hue stroke + dark same-hue text), straight thin lines, step numbers inside titles, formal swatch legend. Default for product or workflow logic where cloud icons would be visual noise.

For an existing diagram set (for example, Diagrams A–F of one program), the set's established visual system (palette, chips, legend, frame geometry) overrides everything — consistency across sibling diagrams beats personal defaults.

## Pattern DNA (Apply Always)

### Ink and Typography
- **Universal ink `#3A414A`:** icon strokes (`lw 1`), neutral edges (`lw 1`), icon title text.
- **Edge labels:** bold `#333333`, protocol- or verb-precise (`OIDC Auth Code + PKCE`, `mTLS`, `POST /orders`, `Async event`); every connector carries a concise 1–4 word label (or omit only on pure visual ties defined in the legend). Never leave mute unlabeled request arrows and never hang paragraphs on lines.
- **Card-layer gray `#5E5E5E`:** white-card borders (`lw 3`), flow edges (`lw 2`).
- **Font scale:** `10 pt` base (icon titles, captions), `8 pt` dense detail, `12 pt` zone/page titles, `9 pt / 7 pt` card header/body, `15–20 pt` mega-titles, `5 pt` micro-captions.
- **Bold is semantic, never decorative:** bold belongs on edge labels, frame/zone titles, and card headers. Icon titles are never bold.

### Frames and Trust Zones
- **Cloud boundaries:** vendor-native container shapes, transparent fill, brand stroke `lw 2`, title colored to match (`#0E76D4` Azure, `#232F3E` AWS, `#248814` VPC).
- **Subnet tinting:** same hue at ~13% alpha fill (hex suffix `22`) with `lw 0`.
- **Hierarchy encoded by stroke pattern, not rainbow colors:** `solid -> dashed -> dotted` going inward; line width scales cleanly (`1 -> 2 -> 3`).
- **Neutral domain grouping:** transparent frame, indigo `#3B48CC` `lw 2`, bold title.
- **Zone emphasis:** flat pastel container `lw 0` (`#FFEBEE` bridge/external warning, `#ECEFF1` facade/adapter layer, `#E3FAE3` scope highlight with pinned bold label).

### Icons and Products
- **Official cloud libraries only:** canonical `120×120` icons with `10 pt` label underneath; never approximate cloud services with generic boxes.
- **Non-catalog products** (API gateways, SaaS platforms, AI providers, ERP/CRM systems): borderless raster logo (`100–400 px`) or standardized styled card. Gateway idiom: `130×130` logo + adjacent white caption box (gray border, `10 pt`) naming the exact plane (e.g., `Public Gateway Data Plane`).
- **Real system names on faces:** use concrete service names, hostnames, or resource names in parentheses — never vague placeholders like `Event bus` or `Backend`.
- **Deliberate emphasis:** a single `lw 3` stroke highlights one focal icon; compact status dots mark newly migrated or changed services.

### Lines and Dash Grammar
- **Default routing:** elbow connectors, corner rounding `12`, destination arrowhead only. Use bidirectional arrows only for genuinely two-way runtime links.
- **Dash grammar:**
  - `solid` = primary runtime request / data flow
  - `dashed` = auth, token exchange, metadata, telemetry, or rollback path
  - `longdash` = control-plane configuration or denied/blocked path (with red `#DC2626` `lw 4`)
  - `dashdot` = session state / secondary metadata

### Composition and Legends
- **Landscape left-to-right narrative:** callers/users enter from the left, gateways/compute sit across the middle, data stores gravitate to the bottom row.
- **Grid & spacing constants:** `20 px` grid; `120 px` icons with `160–320 px` separation; `~60 px` frame padding; card column pitch `340–440 px`.
- **Legends:** formal swatch legend at bottom-left for every card-flow diagram and every architecture diagram with semantic line colors/dashes (`diagram-constitution` Law 9). Nothing may appear on the canvas that the legend cannot explain.

## Code-First Authoring Workflow

1. Load `diagram-constitution` (the 10 hard laws + `PRIMITIVES.md`) alongside this pattern DNA.
2. Pick the dialect and inspect any sibling reference diagram first (via Lucid MCP `fetch` when extending an existing set) so frame coordinates, block widths, icon sizes, and legend geometry stay identical.
3. Author deterministically: write a small generator script -> emit Lucid Standard Import JSON -> run an automated bounding-box containment and pairwise overlap audit -> create with `use_assisted_layout=false` -> post-edit stroke styles and typography -> export full-resolution PNG -> inspect by eye -> iterate until zero clipping, zero lines through shapes, and zero label collisions.
4. Record the generator script path, diagram/document ID, and visual verification notes in the task worklog.
