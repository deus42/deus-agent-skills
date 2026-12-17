# Lucid MCP Renderer Guide & Reference Primitives

Optional renderer-specific addendum for `deus-drawing` when authoring diagrams through Lucid MCP Standard Import. The block/zone tables below provide a **reusable reference palette** for cloud/gateway topologies — adapt labels and zones to your actual architecture while keeping the geometry, line semantics, and Lucid import constraints consistent.

## Lucid MCP Authoring Workflow

1. **Read the live schema first:** fetch `lucid://skills/diagram-specification` (or your Lucid MCP server's diagram specification resource) before calling `lucid_create_diagram_from_specification`, and verify every icon `className` against your Lucid MCP shape-library catalog (never guess names).
2. **Generate and validate deterministically in code:** write a Python or Node script that computes coordinates and emits Standard Import JSON from layout constants — never hand-place the first draft. Run a bounding-box containment/overlap check and `lucid_validate_diagram_specification` (when available) before creating the diagram.
3. **Disable auto-layout:** create with `use_assisted_layout=false` and never set `assistedLayout` on containers — spatial placement carries architectural meaning.
4. **Post-import styling:** Standard Import accepts `solid|dashed|dotted` stroke styles and provides limited font styling. Where your Lucid MCP server or editor supports post-import styling (e.g., via `lucid_run_script` or manual polish in Lucid), upgrade denied lines to `dashlongdash`, session lines to `dashdot`, and page titles to `20 pt` bold; otherwise keep `dashed` / `dotted` with distinct colors and document them in the legend. Pass a single space `" "` as text on empty backdrop rectangles so Lucid does not render `"Text"`.
5. **Safe versioning:** title proposed diagrams `<Subject> (Diagram <X>, PROPOSED)`; rename replaced drafts to `SUPERSEDED - ...`; never silently delete another session's document.

## Canvas and Anchors

- **Working scale:** `~3600 × 2250` units for a full multi-zone cloud topology; bottom-left legend frame `~3060 × 430`.
- **Page title:** transparent block at top-center, `20 pt` bold (`#0F172A` / `#3A414A`).
- **PROPOSED chip:** `~550 × 80`, fill `#FEF3C7`, stroke `#D97706`, placed top-right of the primary cloud frame (`PROPOSED TARGET DESIGN - not deployment evidence`).

## Verified Lucid Named Shapes (`namedShape` / `namedContainer`)

| Element | Lucid `className` | Size (units) |
|---|---|---|
| AWS Cloud frame | `AWSCloudAWS2024` (container) | per layout |
| VPC frame | `VirtualPrivateCloudVPCAWS2024` (container) | per layout |
| Public subnets band | `PublicSubnetAWS2024` (container) | full VPC width, h `180–260` |
| Private subnets band | `PrivateSubnetAWS2024` (container) | full VPC width, h `180–200` |
| Application Load Balancer | `ResElasticLoadBalancingApplicationLoadBalancerAWS2024` | `110–120` |
| Transit Gateway | `ArchAWSTransitGatewayAWS2024` | `120` |
| EKS (cluster badge / API icon) | `ArchAmazonElasticKubernetesServiceAWS2024` | `65` badge / `100` API |
| ElastiCache (session stores) | `ArchAmazonElastiCacheAWS2024` | `100–120` |
| Secrets Manager | `ArchAWSSecretsManagerAWS2024` | `120` |
| Amazon Cognito | `ArchAmazonCognitoAWS2024` | `80–120` |
| Users / caller | `ResUsers48LightAWS2024` | `90–120` |
| Azure AD B2C | `AzureADB2CAzure2024` | `80–110` |
| Microsoft Entra ID | `ManagedIdentitiesAzure2024` (closest icon; label `"Microsoft Entra ID"`) | `80–110` |

**Catalog lookup rule:** never guess a `className` (hallucinated names fail Standard Import). Query your Lucid MCP shape-library catalog before adding any icon outside the verified list above.

## Reference Palette (Example Cloud/Gateway Topology)

### Styled Blocks (Plain Rectangles)

| Role | Size (units) | Fill / Stroke |
|---|---|---|
| Gateway / ingress data plane | `420–490 × 100–130` | `#EEF2FF` / `#1E293B` `2 px` |
| Owning / downstream service card | `290–440 × 100` | `#FFFFFF` / namespace color `2 px` |
| Same-application component | `290–440 × 90` | `#FFFFFF` / namespace color `1 px` |
| Service-token / M2M card | `200 × 100` | `#F5F3FF` / `#6D28D9` `2 px` |
| Route lane chip (public / partner) | `160 × 80` | public `#EEF2FF`/`#0369A1`; partner `#FFF7ED`/`#D97706` |
| Origin-auth gate rectangle | `260 × 70` | `#F0FDF4` / `#166534` `1 px` |
| Edge firewall / inspection appliance | `200 × 100` | `#FFF1F2` / `#DD344C` |
| External control plane | `250 × 130` | `#EEF2FF` / `#0F172A` |
| CDN / edge proxy | `220 × 130` | `#FFFFFF` / `#242F3E` |
| Target capability (not yet live) | `280 × 100` | `#FFFFFF` / `#6D28D9` `DASHED` |
| `DENY` gate (diamond) | `210 × 130` | `#FFF1F2` / `#DC2626` |

### Zone Frames (`rectangleContainer` + `containerTitle`)

| Zone Role | Fill / Stroke |
|---|---|
| Identity providers / Callers | `#F8FAFC` / `#94A3B8` |
| Public internet edge | `#FFFFFF` / `#242F3E` |
| Corporate / private network | `#F0F9FF` / `#0369A1` |
| External control plane | `#FFFFFF` / `#0F172A` |
| Shared compute / cluster | `#FFFFFF` / `#ED7100` |
| Service namespace A | `#F5F3FF` / `#6D28D9` `1 px` |
| Service namespace B | `#FFE4E6` / `#9F1239` `1 px` |
| Observability (target) | `#FAF5FF` / `#6D28D9` |
| Legend | `#FFFFFF` / `#94A3B8` |

### Numbered Flow Chips
- Circle `26–30 px`, fill `#FFFFFF`, ring `2 px` in the flow color, bold digit in the flow color.
- Place at the originating caller and repeat immediately after the ingress boundary so multi-hop flows stay easy to trace.
- **Flow colors:** `1` `#166534` · `2` `#0369A1` · `3` `#0E7490` · `4` `#D97706` · `5` `#0369A1` · `6` `#0E7490`.

### Connector Line Palette (Matches `SKILL.md` Canonical Grammar)

Elbow connectors, destination `arrow` head only (identity ties headless):

| Meaning | Color | Style | Width |
|---|---|---|---|
| Customer / end-user request | `#166534` | `solid` | `3` |
| Public workforce / external API request | `#0369A1` | `solid` | `3` |
| Private / cloud-internal request | `#0E7490` | `solid` | `3` |
| Partner / B2B request | `#D97706` | `solid` | `3` |
| Service identity (M2M) | `#6D28D9` | `solid` | `3` |
| Same-app direct call | `#1E293B` | `solid` | `2` |
| Control-plane config / auth exchange | `#64748B` | `dashed` | `2` |
| Identity trust tie | `#0E7490` | `dashed`, no arrowheads | `2` |
| Telemetry / observability (target) | `#6D28D9` | `dotted` | `3` |
| Session state | `#BE185D` | `dashdot` (post-import edit) | `3` |
| Denied / blocked path | `#DC2626` | `dashlongdash` (post-import edit) | `4` |

## Known Lucid Standard Import Gotchas

1. **Stroke styles at import:** only `solid`, `dashed`, and `dotted` are accepted at import time; upgrade to `dashdot` and `dashlongdash` post-import if your Lucid MCP server or editor supports it (otherwise keep color-coded `dashed` / `dotted` matching the legend).
2. **Typography post-edit:** Standard Import exposes no font controls; apply `font_size` and `bold` post-import (e.g., title `20 pt` bold).
3. **Avoid `note` shapes:** Lucid's `note` shape renders a corner badge glyph — never use it on stakeholder diagrams.
4. **Empty rectangle placeholder:** an empty string `""` renders a literal `"Text"` placeholder — pass a single space `" "` instead.
5. **ASCII-safe labels:** keep emoji out of import text; plain ASCII punctuation is safest across exports.
6. **Container title headroom:** `containerTitle` renders as a floating pill above the frame — leave `>= 40 px` clear headroom above every titled container.
7. **Strict containment & overlap audit:** verify in code before import that every child bounding box lies strictly inside its parent container and that no two non-container shapes overlap.
8. **Payload & z-order limits:** `2 MB` JSON max; z-order follows array order; all lines render as one group above or below all shapes.
