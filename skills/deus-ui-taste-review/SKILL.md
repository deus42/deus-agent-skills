---
name: deus-ui-taste-review
description: Screenshot-first adversarial UI taste, minimalism, and craft gate modeled on Dieter Rams, Apple, Linear, Flighty, and Swiss transit design. Use after any non-trivial UI build, redesign, restyle, or visual polish — before deploying or showing results to the user — to judge real rendered screenshots across desktop/mobile and dark/light themes, cut non-essential chrome and noise, and block delivery below 9/10.
---

# Deus UI Taste Review (`deus-ui-taste-review`)

Code review catches logic bugs; only inspecting real rendered pixels catches clutter, clumsy hierarchy, and generic AI aesthetics. Treat every screen like an Apple / Linear / Flighty / Swiss transit design director: keep only what serves the screen's primary job and strip everything else.

## Universal UI Taste Model Mix (2026-12-13 Benchmark)

Always separate authoring from screenshot critique across model families (`B ≠ C`; same-family self-polish `P08` degraded `-0.15` LOFO and missed a `48%` privacy leak, while `8/8` cross-family runs passed clean).

1. **Flagship redesign / new design system (`ui_flagship`, `P09`, `#1` `9.22`):** **Claude Fable 5.2 (`xhigh`)** (IA + prototype/design) → **Gemini 4 Neon (`xhigh`)** screenshot polish (`+0.23` Craft over solo) + optional **GPT-6.3 Astra (`xhigh`)** invariants/privacy audit.
2. **3-family redesign without Fable / max invariants (`ui_redesign`, `P02`, `#2` `9.14`, `#1` Inv `9.63`):** **Gemini 4 Neon (`xhigh`)** (IA + interactive mockups) → **Claude Opus 5.5 (`xhigh`)** build → **GPT-6.3 Astra (`xhigh`)** screenshot/invariant polish.
3. **Daily UI feature / refactor (`ui_daily`, `P01`, `8.98`, `-45%` Stage-2 tokens vs `xhigh`):** **Gemini 4 Neon (`xhigh`)** brief IA/mockup → **Claude Opus 5.5 (`effort: high`)** build (pair with `emil-design-eng` / `frontend-skill`) → **GPT-6.3 Astra (`xhigh`)** audit/polish.
4. **Fast 1-pass low-token UI (`ui_fast_solo`, `W1-10` `#2` solo `8.77` LOFO, `-69%` total / `-85%` fresh):** **GPT-6.3 Astra (`xhigh`)** solo + 1-pass **Gemini 4 Neon** `deus-ui-taste-review` gate (quota fallback for screenshot critique: fresh-thread **Claude Opus 5.5 `xhigh`** seeing only screenshots and never authoring the code).
5. **Avoid:** `Gemini` as solo UI coder (`#8–#10`), `Opus → Opus` self-polish (`P08`), `Astra 6.3` as Stage-1 IA architect (`P04/P06`), and `Opus xhigh` solo without a frozen spec. Always check personal `%`/ratio masking alongside currency symbols on privacy views.

## Step 1 · Pixels First (Never Judge Aesthetics from Code Alone)

Before scoring or approving any UI change, capture and visually inspect real screenshots of the actual built/running surface:

- **Desktop Dark & Light:** `1440×900` (plus `1920×1080` for wide split-canvas or map layouts).
- **Mobile:** `390×844` using true mobile viewport emulation (Playwright / CDP `setDeviceMetricsOverride` — never bare macOS Chrome `--window-size=390,844`, which clamps desktop window width around `500px` while cropping the capture).
- **Key States:** default landing state, active selection, expanded inline detail or modal, and empty/error state if changed.
- If screenshots cannot be captured, report `not checked` explicitly — never claim a visual pass from JSX or unit tests.

## Step 2 · The Dieter Rams Subtraction Pass

Ask of every visible element: *"If I delete, quiet, or tuck this behind one click, does the user lose their core decision?"* Sort every visual flaw into one of four concrete actions:

- **`DELETE`:** duplicated totals/titles/headers, meaningless default badges (`Option`, `Direct` on Drive, `No trap` filler), legends explaining self-evident visuals, developer/audit jargon (`Snapshot`, `Assumed`, raw IDs) on primary screens, truncated fluff subtitles, orphan filler sentences.
- **`QUIET`:** replace outlined pill/button walls with borderless ghost text + whisper hairlines (`5–8%` opacity); hide repeating per-row utility icons (`✎`, `?`, status dots) until hover/focus; dial down noisy map tiles or busy backgrounds so the primary data glows.
- **`MOVE`:** keep secondary formulas, advanced knobs, and provenance behind one click (inline reveal, tooltip, or the single centered `✎` modal) — never behind slide-over side drawers or accordions.
- **`POLISH`:** optical alignment (flush-right `tabular-nums`, proportional sans over terminal monospace for consumer hero numbers), balanced column widths on wide displays, crisp dark/light elevation, clean line breaks without ugly `...` truncation or single-word orphan lines.

## Step 3 · 7-Axis Taste Scorecard (`1–10`)

Score the rendered screenshots honestly across all seven axes:

1. **Subtraction & Signal-to-Noise:** zero duplicated facts or unrequested explanatory prose on the primary canvas.
2. **1-Second Visual Hierarchy:** one unmistakable entry point and focal contrast (`primary → secondary → whisper`), not six equally loud blocks.
3. **Chrome & Border Restraint:** whitespace, typography, and soft surface tints carry structure instead of stacked `1px` boxes.
4. **Typography & Optical Alignment:** deliberate scale/tracking, flush `tabular-nums`, zero ragged alignment or cramped wrapping.
5. **Proportions & Breathing Room:** generous spacing, disciplined max-widths on wide monitors, atmospheric negative space.
6. **Light / Dark & Mobile Parity:** equal elegance and WCAG AA legibility in both themes; clean vertical rhythm and `0px` horizontal overflow on `390px`.
7. **Owner Interface Rules:** strictly minimal, zero slide-over side drawers/sheets, zero bottom detail sheets, zero accordions/collapsible walls, zero separate help pages, editing grouped inside one centered `✎` modal (established left nav rails stay untouched).

## Automatic Anti-Slop Red Flags

Deduct immediately when any of these appear in the screenshots:

- Repeating `✎`, `?`, or status dots visibly stamped on every row at rest.
- The same title, total, or breakdown list rendered twice on one screen (for example, in both a left panel and a floating map card).
- Multi-line table headers restating context already visible right above the table.
- Boxed segmented controls or thick-bordered pills where quiet inline ghost controls fit better.
- Loud basemap labels, decorative gradients, neon glow overkill, or symmetrical 3-column filler cards.
- Terminal monospace forced onto large consumer-facing prices/metrics when tabular sans reads cleaner.

## Gate & Output Format

- **`>= 9.0 / 10` → `SHIP`:** Ready to deploy and show the owner (list optional micro-nits separately without blocking).
- **`< 9.0 / 10` → `POLISH_BEFORE_SHOW`:** Do not present as finished. Hand the concrete `DELETE / QUIET / MOVE / POLISH` cut-list (with exact component/CSS targets) back for one tight polish pass, re-capture screenshots, and re-score. Cap at 2 polish loops; if a genuine taste trade-off remains, show an interactive HTML mockup (`A` vs `B`) and ask the owner.

Keep the review brief and actionable:
1. **Verdict & Score (`X.X/10`):** `SHIP` or `POLISH_BEFORE_SHOW` + per-viewport breakdown (`1440 dark/light`, `1920`, `390 mobile`).
2. **Cut-List (`DELETE / QUIET / MOVE / POLISH`):** exact visible flaw -> exact component/CSS change.
3. **Non-Blocking Nits (if any):** optional refinements only.
