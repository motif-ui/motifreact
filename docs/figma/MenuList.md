# MenuList: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                                           | ID                                         |
| -------------------------------------------------------------- | ------------------------------------------ |
| Page                                                           | `675:586`                                  |
| Component set `MenuList` (30 variants)                         | `679:4366`                                 |
| Part `_MenuList/Item` (96 variants)                            | `677:1337`                                 |
| Doc frame / Playground frame                                   | `680:4074` / `680:4130`                    |
| Sections: Documentation, Playground, Component, Internal parts | `675:587`, `675:588`, `675:589`, `675:590` |
| Spec tables (group)                                            | in `675:589`: `spec tables` `681:5684`     |

## Properties

- `MenuList`: variants `variant` (undefined default, primary, secondary, accent, opposite) × `type` (solid default,
  underline, textOnly) × `collapsed`. Table: columns `variant`, blocks `collapsed=false` / `collapsed=true`, rows
  `type`. Booleans `collapseButton`, `footer`; text `footerText`. The collapsed variants have no footer layer (code does not
  render it). `size` is the instance width (sizing/256 · 320 · 512);
  logo, items and the controlled collapse are instance overrides.
- `_MenuList/Item`: `level` (main, sub) × `state` (default, hover, active, disabled) × `type` × `surface` (plain,
  primary, secondary, accent). Booleans `showLabel` (off when collapsed), `chip`, `arrow`, `divider`, `nested` (sub:
  sizing/space/16 further in); text `label`; exposed `icon` and `chip`. The item's colors come from the menu's surface
  in code (custom properties); Figma cannot inherit them, so the surface is an axis of the part.

## Decisions

- opposite: Figma has no "opposite of the page" mode. The menu fill is `color/surface/opposite` (page mode:
  neutral-800 on Light, neutral-100 on Dark) and the `content` frame is set to Dark (light page); on a dark page set
  the content frame to Light (doc Dark panel, opposite scenario).
- Filled menus: items `color/on-{v}-soft`, hover and active `color/on-{v}`, active solid fill `color/surface/on-media`,
  underline line `color/{v}/solid-hover`, divider `color/on-{v}-soft`, disabled `color/on-{v}-disabled`.
- Divider: a spaced line (sizing/space/6 above and below, `color/border/strong`) in solid and textOnly; the underline
  item's own line in `color/border/strong`.
- Main item text binds label-lg size and line height with the `stronger` weight (no text style: a style's weight would
  win); sub items use the body-md style. A row is at least 48 tall (a text line plus padding, as in code).
- Collapse button: the `density_medium` Icon at `sizing/icon/xl` (code: a native button with the Motif icon).
- Spec: Color spec (type blocks × surface rows × default, hover, active, disabled, focus). Scenarios: collapsed
  submenu beside the menu (no variant, primary), nested submenu (the three types), opposite on a light and a dark page.
