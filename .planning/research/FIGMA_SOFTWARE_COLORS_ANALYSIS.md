# Figma Software Colors - Deep Structure Analysis
Last Updated: 2026-02-26


Generated: 2026-02-13  
Project: Khanect OMNI  
Source: https://www.figma.com/design/vqEaijNSo75TjwPT5IuEpG/Software-colors?node-id=0-1&t=5SvdsMZDw18yDL1e-1  
Figma file key: `vqEaijNSo75TjwPT5IuEpG`  
Root node analyzed: `0:1`

---

## 1. Scope and Method

This document captures a detailed structural analysis of the Figma file named **Software-colors** from the provided link, based on MCP extraction.

Data collected successfully:
- `get_metadata(fileKey="vqEaijNSo75TjwPT5IuEpG", nodeId="0:1")` returned a large node map.

Data collection blocked:
- `get_design_context` returned a Figma selection error before extraction.
- `get_screenshot` was blocked by Figma MCP seat/plan tool-call limits.
- Any further `get_metadata`/`get_variable_defs` calls were blocked by the same limit.

Important consequence:
- Exact color values (HEX/RGB), style token names, effect details, and font style payloads could not be extracted in this pass.
- The `get_metadata` payload itself was truncated (`...975130 tokens truncated...`), so this report is deep but not mathematically exhaustive for every nested child node.

---

## 2. Top-Level Canvas Map

Root canvas:
- Node `0:1` - `Page 1` - `canvas`

Primary children discovered at top level:

| Node ID | Name | Type | Position (x,y) | Size (w x h) | Notes |
|---|---|---|---|---|---|
| `1:2` | `4.1` | frame | `(0,0)` | `1920 x 1080` | Base swatch board with tonal scale labels 50-950 |
| `1:26` | `Screenshot 2025-12-16 at 8.38.23 AM 1` | rounded-rectangle | `(3168,174)` | `1340 x 830` | Raster-like screenshot block |
| `1:38` | `Linear Colors` | frame | `(2935,-93)` | `100 x 1531` | Vertical set of circular swatches |
| `1:33290` | `Theming Light Mode` | section | `(0,2182)` | `15237 x 1950` | Large light-mode theming zone |
| `1:33599` | `4.1` | frame | `(0,-1408)` | `1920 x 1080` | Large-scale component showcase |

---

## 3. Tonal Palette Board (`1:2`)

Frame details:
- Node: `1:2`
- Name: `4.1`
- Size: `1920 x 1080`

This frame presents an 11-step tonal sequence labeled from `50` to `950`, with each tone visually represented by a `100 x 150` rounded rectangle swatch.

### 3.1 Tone labels (text nodes)

| Tone | Node ID | Position (x,y) |
|---|---|---|
| 50 | `1:3` | `(316,631)` |
| 100 | `1:4` | `(433,631)` |
| 200 | `1:5` | `(553,631)` |
| 300 | `1:6` | `(677,631)` |
| 400 | `1:7` | `(800,631)` |
| 500 | `1:8` | `(924,631)` |
| 600 | `1:9` | `(1048,631)` |
| 700 | `1:10` | `(1174,631)` |
| 800 | `1:11` | `(1297,631)` |
| 900 | `1:12` | `(1420,631)` |
| 950 | `1:13` | `(1545,631)` |

### 3.2 Swatch rectangles (rounded-rectangle nodes)

All swatches appear to be `100 x 150`, aligned horizontally at `y=465`, each under/over a tone label.

| Rect Node ID | Position (x,y) | Probable tone mapping by position |
|---|---|---|
| `1:16` | `(290,465)` | 50 |
| `1:18` | `(414,465)` | 100 |
| `1:20` | `(538,465)` | 200 |
| `1:22` | `(662,465)` | 300 |
| `1:24` | `(786,465)` | 400 |
| `1:14` | `(910,465)` | 500 |
| `1:15` | `(1034,465)` | 600 |
| `1:17` | `(1158,465)` | 700 |
| `1:19` | `(1282,465)` | 800 |
| `1:21` | `(1406,465)` | 900 |
| `1:23` | `(1530,465)` | 950 |

Inference:
- This board is organized exactly like a software token scale (`50` to `950`), likely intended for design-token export.

---

## 4. Linear Colors Column (`1:38`)

Frame details:
- Node: `1:38`
- Name: `Linear Colors`
- Position: `(2935,-93)`
- Size: `100 x 1531`

Contains 10 circular swatches (`100 x 100`) stacked vertically with regular spacing.

| Node ID | Name | Position (x,y) |
|---|---|---|
| `1:27` | Ellipse 1 | `(0,0)` |
| `1:28` | Ellipse 2 | `(0,159)` |
| `1:29` | Ellipse 7 | `(0,318)` |
| `1:36` | Ellipse 5 | `(0,477)` |
| `1:30` | Ellipse 8 | `(0,636)` |
| `1:31` | Ellipse 3 | `(0,795)` |
| `1:35` | Ellipse 13 | `(0,954)` |
| `1:32` | Ellipse 10 | `(0,1113)` |
| `1:33` | Ellipse 11 | `(0,1272)` |
| `1:34` | Ellipse 12 | `(0,1431)` |

Pattern notes:
- Uniform delta of `159px` between circles.
- Indicates a second palette representation, likely for gradient/sequence demonstration.

---

## 5. Theming Light Mode Section (`1:33290`)

Section details:
- Node: `1:33290`
- Name: `Theming Light Mode`
- Position: `(0,2182)`
- Size: `15237 x 1950`

This is a large thematic composition area that includes at least one full dashboard mock and many nested components. The metadata confirms a **light mode system** and a complex component inventory.

### 5.1 Key nested frame: dashboard variant

| Node ID | Name | Type | Position | Size | Notes |
|---|---|---|---|---|---|
| `1:14289` | 4.1 | frame | `(7867,392)` | `1920 x 1080` | Main light-mode dashboard composition |
| `1:14290` | Frame 1411067912 | frame | `(310,192.43)` | `1300 x 695.14` | App shell body region |
| `1:14291` | Rectangle 2196 | rounded-rectangle | `(0,0.0009)` | `1300 x 695.14` | Outer container/background |
| `1:14292` | Rectangle 2190 | rounded-rectangle | `(215.76,6.32)` | `1085.14 x 688.82` | Main content surface |

### 5.2 Left sidebar architecture (within `1:14290`)

Observed structure strongly resembles a SaaS navigation rail with account block, search/quick-add, nav clusters, promo card, and utility actions.

High-signal nodes:
- Branding/account:
  - `1:14293` Rectangle 2208 (`188.68 x 44.24`)
  - `1:14294` text `admin@kangaroo.com`
  - `1:14295` text `Kangaroo Inc.`
  - `1:14299` + `1:14300` + `1:14301` icon/avatar cluster

- Search and quick actions:
  - `1:14374` Group 1321319200 - search row (`Search`)
  - `1:14380` Group 1321319167 - quick add row (`Quick Add Link`, hotkey `Cmd+K`)
  - These two groups share the same coordinates, suggesting state/variant overlap.

- Navigation items:
  - `1:14307` Home
  - `1:14311` Analytics
  - `1:14342` Customers (with badge count and chevron)
  - `1:14327` Partners (with `New` badge)
  - `1:14336` Payouts
  - `1:14316` Settings
  - `1:14321` Help Center

- Dividers and segmentation:
  - `1:14354` Vector 2761 (horizontal divider)
  - `1:14355` Vector 2762 (horizontal divider)

- Integration/account utility:
  - `1:14356` Link Integrations row with multiple provider logos
  - `1:14359` child icon group includes Google Drive, Firebase Hosting, Dropbox logos

- Promotional/info card:
  - `1:14385` Group 1321319183 (`185.07 x 115.56`) with:
    - New badge,
    - CTA button,
    - dismiss icon (`x`)
    - descriptive texts.

### 5.3 Main content scaffolding

Top utility bars and row placeholders:
- `1:14399` to `1:14402` are four repeated row blocks, each `1045.42 x 54.17`.

Primary data card/table area:
- `1:14414` Frame 1814106040 (`1045.65 x 325.79`), contains:
  - container rectangle `1:14415`
  - row separators (`1:14440`, `1:14441`, `1:14442`, `1:14443`, `1:14444`)
  - repeated item groups with avatar/icon, title, metadata, and right-side action button
  - multiple control modules (`search`, `settings`, `sliders`, `link`) in sibling frames.

Heading/tools:
- `1:14409` Links heading group with chevron.
- `1:14404` utility action with icon and text.

### 5.4 Analytics widgets and charting modules (same large composition)

Even with truncation, metadata clearly exposes multi-chart analytics components:

- Metric headline:
  - `1:14161` text `Total clicks:`
  - `1:14175` numeric value `352`

- Chart axis labels:
  - X-axis day initials in `1:14162` (M, T, W, T, F, S, S)
  - Y-axis values in `1:14170` (10, 20, 30, 40)

- Legend:
  - `1:14203` labels: `Clicks`, `Signups`, `Conversions`

- Grid/plot area:
  - `1:14184` + `1:14199` groups include line/grid vectors and masked chart regions.

- Ranked horizontal bars:
  - `1:14232`..`1:14248` groups show item bars with counts:
    - `124`
    - `86`
    - `51`
    - `46`
    - `21`

- View mode panel:
  - `1:14252` block with `Cards` and `List` options, ordering controls, and archived links.

Interpretation:
- This section does not only define colors; it validates color application in a full light-themed product context with nav, tables, charts, and control surfaces.

---

## 6. Separate Component Showcase Frame (`1:33599`)

Frame details:
- Node: `1:33599`
- Name: `4.1`
- Position: `(0,-1408)`
- Size: `1920 x 1080`

This appears to be an isolated component scale/testboard where individual controls are enlarged.

Key children:

| Node ID | Name | Size | Notes |
|---|---|---|---|
| `1:33600` | Frame 1411067652 | `228.37 x 61.13` | Button/CTA-like unit with `arrow-up-right` |
| `1:33605` | Frame 1411067650 | `324.28 x 77.80` | Action row with icon + text + pointer |
| `1:33613` | Frame 1411067894 | `157.77 x 63.29` | Multi-logo chip group |
| `1:33628` | Frame 1411067645 | `278.03 x 77.80` | Settings icon + text unit |
| `1:33633` | Frame 1411067646 | `257.04 x 77.80` | Sliders icon + text unit |
| `1:33645` | Frame 1411067649 | `332.26 x 88.92` | Link icon + text unit |
| `1:33650` | Group 1321319153 | `447 x 84.57` | Large nav item (`Home`) with icon |

Purpose inference:
- Component sizing calibration and reusable UI element testing.

---

## 7. Design System Signals (Inferred)

These are inferences from node structure/naming and spatial organization, not direct style payload values.

### 7.1 Color model
- Dual palette pattern is present:
  - Tonal token-like scale (`50` to `950`) in rectangular swatches.
  - Linear/sequence circular swatches (`Linear Colors`) likely for gradients or continuous visual ramps.

### 7.2 Theming strategy
- Explicit section named `Theming Light Mode` indicates mode-based theming architecture.
- The light-mode canvas is very large (`15237px` width), suggesting multiple scenarios/components are validated in one board.

### 7.3 Product-context validation
- Color definitions are not isolated; they are tested against:
  - navigation,
  - list/data tables,
  - badges and alerts,
  - charts and legends,
  - cards/list toggle states,
  - icon-heavy controls.

### 7.4 Tokenization readiness
- Repeated component/frame names and systematic numeric labels suggest a token-ready system, but exact style/token names are blocked until variable extraction is available.

---

## 8. Gaps That Could Not Be Resolved in This Pass

Due to MCP plan limits and initial selection failure:

1. Exact color values for each swatch (`50...950`) are not available.
2. Fill/stroke/effect values for UI components are not available.
3. Typography styles (font family, weight, size, line-height) are not available in full style form.
4. `Linear Colors` circle value mapping (if named tokens exist) is unavailable.
5. Full nested node inventory is incomplete because metadata output was truncated.
6. Screenshots for visual validation were not retrievable.

---

## 9. Recommended Follow-Up Extraction (When MCP Limit Resets)

Run in this order for complete documentation:

1. `get_metadata` on root:
   - `fileKey=vqEaijNSo75TjwPT5IuEpG`, `nodeId=0:1`
2. `get_design_context` for focused nodes:
   - `1:2` (tonal swatches)
   - `1:38` (linear circles)
   - `1:14289` (light-mode dashboard)
   - `1:33599` (component showcase)
3. `get_variable_defs` on:
   - `1:2`
   - `1:38`
   - `1:14289`
4. `get_screenshot` on:
   - `1:2`
   - `1:38`
   - `1:14289`
   - `1:33599`

Expected result of follow-up:
- Finalized color token table (`name`, `hex`, `rgb`, `hsl`, usage),
- full component-state color map,
- complete typography and effect specs,
- screenshot-backed documentation.

---

## 10. Summary for Current Session

This Figma file is structured as a software color system plus applied light-mode UI validation:
- A clear 11-step tonal palette (`50-950`),
- a 10-step linear/circular palette,
- a large light-theme component ecosystem demonstrating real product usage,
- and a separate enlarged component showcase board.

This report is detailed and reliable for structure, hierarchy, layout, and node mapping.  
Color value-level accuracy requires one additional extraction pass once Figma MCP tool-call limits are available again.


