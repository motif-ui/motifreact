# NavBar: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                                           | ID                                     |
| -------------------------------------------------------------- | -------------------------------------- |
| Page                                                           | `721:22`                               |
| Component set `NavBar` (15 variants)                           | `725:1363`                             |
| Part `_NavBar/MenuItem` (12 variants)                          | `722:155`                              |
| Part `_NavBar/SubMenuItem` (4) · `_NavBar/SubMenu`             | `722:178` · `722:200`                  |
| Part `_NavBar/SearchResult` (2) · `_NavBar/SearchResults`      | `722:205` · `722:212`                  |
| Part `_NavBar/Logo` (a sample image)                           | `721:48`                               |
| Doc frame / Playground frame                                   | `726:1794` / `726:1850`                |
| Sections: Documentation, Playground, Component, Internal parts | `721:23`, `721:24`, `721:25`, `721:26` |
| Spec and Scenarios tables (group)                              | in `721:25`: `spec tables` `727:2089`  |

## Properties

- `NavBar`: variants `variant` (neutral default, primary, secondary, accent, opposite) × `layout` (desktop default,
  mobile, mobile-open: the screen width, lg). Booleans `elevated` (an `elevation` layer), `logo`, `mainMenu` (also the
  hamburger), `search`, `button`, `actionMenu`. Table: columns `layout`, rows `variant`, so it grows downwards. Desktop
  is 1024 wide, the mobile layouts 560 (below lg).
- `_NavBar/MenuItem`: `state` (default, hover, active) × `surface` (neutral, primary, secondary, accent); `label`,
  `showIcon` + `icon`, `arrow`. Opposite uses `surface=neutral` in the other mode.
- `_NavBar/SubMenuItem`: `state` (default, hover) × `direction` (right default, left: `subMenuDirection`; left reverses
  the row, the arrow first pointing left, the text right-aligned, the icon last); `label`, `showIcon` + `icon`, `arrow`
  (nested submenu).
  `_NavBar/SubMenu` holds three exposed items; `_NavBar/SearchResult` (`state`, `text`) and `_NavBar/SearchResults`
  three exposed results.

## Decisions

- opposite: the bar fill is `color/surface/opposite` and the `content` frame is set to Dark (light page); on a dark page
  set it to Light (doc Dark panel).
- The button is a Button instance: primary on neutral and opposite bars, neutral on the filled ones (the opaque
  `color/neutral/soft` reads on any fill).
- Hover layers (submenu items, search results) are `color/neutral/overlay`; the menu bar items only change their text
  color. The mobile list uses the bar colors for inline submenu items (overrides) and `color/border/soft` or
  `color/on-{variant}-soft` lines.
- The open item in mobile-open swaps its arrow to `keyboard_arrow_up` (code turns the arrow 180°).
- Spec: Color spec in two blocks, each bar × default, hover, active, focus: Menu bar (lg and up, `_NavBar/MenuItem`)
  and Mobile menu (below lg: a list row with its line and an inline submenu item). Scenarios: open submenu (right and
  left, each with a nested submenu), search results (plain, hovered), elevated.
- Icons follow the text color: a swapped icon keeps its own fill, so recolor it to the label's variable after a swap.
- No caret between an item and its submenu (the code has none).
- The results' max height per `visibleContainerSize` (sm, md, lg) is `sizing/116 · 194 · 272`; the doc row and the
  behavior note name these tokens. `_NavBar/SearchResults` shows three results and no max height.
- Light & Dark use the mobile layout (the desktop bar is wider than the doc panels).
- No Examples.
