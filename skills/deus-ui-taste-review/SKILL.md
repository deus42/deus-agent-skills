---
name: deus-ui-taste-review
description: Screenshot-first adversarial UI taste, minimalism, and craft gate modeled on Dieter Rams and precision Swiss/editorial interfaces. Use after any non-trivial UI build, redesign, or visual polish — before shipping — to judge real rendered screenshots across desktop dark/light and mobile viewports, cut non-essential chrome, and block delivery below 9/10.
---

# Screenshot-First UI Taste Review (`deus-ui-taste-review`)

Code review catches logic bugs; only inspecting real rendered pixels catches clutter, clumsy hierarchy, and generic aesthetics. Keep only what serves the screen's primary job and strip everything else.

## Cross-Family Separation (`Builder != Visual Critic`)

Always separate UI implementation from screenshot critique across **different model families** in a fresh zero-history session (`deus-cross-model-review`). Self-critiquing your own UI misses layout regressions, clutter, and privacy/masking leaks. If only one model family is available, run a fresh zero-history session that sees **screenshots and the spec only** (never the author's code rationale) and mark it explicitly as a same-family fallback.

## Step 1 · Pixels First (Never Judge UI from Code Alone)

Before scoring or approving any UI change, capture and inspect real screenshots of the actual built/running surface:

- **Desktop Dark & Light:** `1440×900` (plus `1920×1080` for wide split-canvas or dashboard layouts).
- **Mobile:** `390×844` using true mobile viewport emulation (Playwright / CDP device metrics — never a desktop browser window shrunk to 390 px, which clamps window chrome and crops layouts falsely).
- **Key States:** default landing state, active selection, expanded inline detail or modal, and empty/error state if touched.
- If screenshots cannot be captured, report **`not checked`** explicitly — never claim a visual pass from JSX, CSS, or unit tests.

## Step 2 · The Dieter Rams Subtraction Pass

Ask of every visible element: *"If I delete, quiet, or tuck this behind one click, does the user lose their core decision?"* Sort every visual flaw into one of four concrete actions:

- **`DELETE`:** duplicated totals, repeated headers, meaningless default status pills (for example, stamping `"Default"` or `"Active"` on every normal row), legends explaining self-evident visuals, internal/debug jargon (raw IDs, `"Snapshot"`, `"Assumed"`) on end-user screens, and filler subtitles.
- **`QUIET`:** replace heavy outlined button/pill walls with borderless ghost text and subtle hairlines (`5–8%` opacity); reveal repeating per-row utility icons on hover/focus instead of stamping them permanently; mute noisy backgrounds so primary data stands out.
- **`MOVE`:** tuck secondary formulas, advanced controls, and metadata behind one explicit click (inline reveal, popover, or focused modal) rather than crowding the primary canvas.
- **`POLISH`:** optical alignment (flush-right `tabular-nums`, balanced column widths on wide monitors, clean typographic scale), crisp dark/light contrast (WCAG AA), zero ugly mid-word `...` truncation, and zero single-word orphan lines.

## Step 3 · 7-Axis Taste Scorecard (`1–10`)

Score the rendered screenshots honestly across all seven axes:

1. **Subtraction & Signal-to-Noise:** zero duplicated facts or unrequested explanatory prose on the primary canvas.
2. **1-Second Visual Hierarchy:** one unmistakable focal entry point and clear contrast (`primary -> secondary -> whisper`), not six equally loud cards.
3. **Chrome & Border Restraint:** whitespace, typography, and soft surface tints carry structure instead of stacked `1 px` boxes.
4. **Typography & Optical Alignment:** deliberate scale/tracking, flush `tabular-nums`, zero ragged alignment or cramped wrapping.
5. **Proportions & Breathing Room:** generous spacing, disciplined max-widths on wide monitors, calm negative space.
6. **Light / Dark, Mobile & Accessibility Parity:** equal legibility and WCAG AA contrast in both themes; clean vertical rhythm, keyboard focus visibility, and `0 px` horizontal overflow on `390 px`.
7. **Project Interface Constraints:** honors the target project's design tokens, navigation patterns, privacy masking (masking sensitive values/ratios consistently if a privacy toggle exists), and layout rules without inventing unrequested chrome.

## Automatic Red Flags (Deduct Immediately)

- Repeating utility icons (`edit`, `?`, status dots) visibly stamped on every row at rest.
- The same title, total, or summary rendered twice on one screen (for example, both in a sidebar and an overlapping card).
- Multi-line table headers restating context already visible right above the table.
- Heavy boxed segmented controls or thick-bordered pills where quiet inline ghost controls fit better.
- Decorative gradients, loud glow effects, or symmetrical 3-column filler cards added without user value.
- Terminal monospace forced onto consumer-facing hero metrics when proportional tabular sans reads cleaner.

## Gate & Output Format

- **`>= 9.0 / 10` -> `SHIP`:** Ready to deploy and present (list optional micro-nits separately without blocking).
- **`< 9.0 / 10` -> `POLISH_BEFORE_SHOW`:** Do not present as finished. Return the concrete `DELETE / QUIET / MOVE / POLISH` cut-list with exact component/CSS targets for a targeted fix pass, re-capture screenshots, and re-score. Enforce the **2-round polish cap** (`deus-anti-rabbit-hole`); if a genuine taste trade-off remains after round 2, show an A/B visual comparison and ask the owner.

Keep the review concise and actionable:
1. **Verdict & Score (`X.X/10`):** `SHIP` or `POLISH_BEFORE_SHOW` + per-viewport breakdown (`1440 dark/light`, `390 mobile`).
2. **Cut-List (`DELETE / QUIET / MOVE / POLISH`):** exact visible flaw -> exact component/CSS change.
3. **Non-Blocking Nits (if any):** optional refinements only.

---

## Optional Strict-Minimalism Profile (Opt-In per Project)

Enable these extra constraints when the project specifies ultra-minimal editorial surfaces (for example, personal tools or calm dashboards):
- Zero slide-over side drawers, bottom sheets, accordions, or separate help pages — reveal details inline or on a dedicated route.
- Consolidate record editing behind a single centered edit modal instead of scattered inline inputs.
- Preserve established navigation rails untouched unless explicitly asked.
