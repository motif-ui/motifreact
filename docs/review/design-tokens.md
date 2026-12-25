# Design token rules

They cover what stylelint cannot see: whether the chosen token fits the element's role. They apply to the component SCSS
(`src/lib/components/**`) and to the token generator (`src/scripts/tokens`). The docs SCSS (`src/docs/**`, `.storybook`) is
out of scope: it may use fixed values.

The generator (`src/scripts/tokens/buildTokens.ts`) and the generated CSS (`src/lib/styles/themes/*.css`) are
the source of truth for token names. If a rule here and the generator disagree, flag the mismatch.

Themes: every theme has a seed file in `src/lib/styles/tokens/themes/`; the generator writes its CSS and W3C DTCG JSON to
`src/lib/styles/themes/<name>.css` and `<name>.tokens.json`, which the package ships. The non-palette token names are the
same in every theme, so a rule that holds for one theme holds for all. `basic` is the default theme and the one Figma uses.

## 1. Generated and frozen files

- Never edit generated files by hand: `src/lib/styles/themes/*`, `src/lib/styles/tokens/generated/*` and
  `src/lib/motif/types/tokenNames.ts`. Changes go through the generator, then `npm run build:mtf-tokens`. Flag a generated
  file that changed without a matching generator change.
- `default-theme.css` is deprecated. The part after its marker line is frozen: flag any addition to it.

## 2. No raw values

Flag literal colors (`#hex`, `rgb()`, `hsl()`, named colors except `transparent`/`currentColor`), literal lengths for spacing
or sizes (`8px`, `0.5rem`), literal `font-size`/`line-height`/`font-weight`, literal `box-shadow` and literal `border-radius`.
Allowed: `0`, percentages, `auto`, `inherit`, unitless multipliers, transforms and durations.

## 3. Spacing vs. fixed sizing

The numeric scales behave differently:

| Token                   | Use for                                                                 | Follows the theme's space seed |
| ----------------------- | ----------------------------------------------------------------------- | ------------------------------ |
| `--mtf-sizing-space-N`  | spacing inside a component: padding of controls, gaps, insets, offsets  | yes                            |
| `--mtf-sizing-layout-N` | the inner padding of a content box (see below)                          | at half the rate               |
| `--mtf-sizing-gutter-N` | the space between boxes and around the page: Grid gaps, page margins    | no                             |
| `--mtf-sizing-N`        | an element's own size: width, height, max-height                        | no                             |
| `--mtf-sizing-border*`  | border, divider and outline widths (see below)                          | no (follows the border seed)   |
| `--mtf-sizing-icon-*`   | an icon beside text: `icon-{size}` of the component's size or text step | no (follows the font seed)     |

- N is the px value in the basic theme for every scale (`space-8`, `layout-8`, `gutter-8` and `sizing-8` are all 8px).
  The value is what Figma shows.
- Spacing takes one of three tokens, by where it is:
  - **a content box's inner padding:** `layout`. A content box has its own background or border and holds content the
    user gives (text, children): Alert, Card parts, Modal and Drawer parts, Panel, Toast, Tooltip, Popover with text,
    a ListView row, a Table cell, the NavBar bar, the drop zone;
  - **between boxes and around the page:** `gutter` (Grid gaps);
  - **everything else:** `space`: gaps, the padding of controls (Button, input, chip, page item, menu item), and boxes that
    hold what the component makes itself (picker panels, the Slider value label).
- Flag `layout` or `gutter` used anywhere else. A layout that breaks at an extreme seed is not a reason for another token.
- A figure with room inside it (an avatar, a page item, a progress circle, a step or timeline marker, a badge) takes its
  size from `figure-size($size, $room)`: its basic size plus what the room inside grows by with the space seed. `$room` is
  the space on each side of its content in the basic theme. A figure with no room inside (a checkbox box, a radio, a
  dot) keeps its fixed `--mtf-sizing-N`. Flag a figure with room inside on a fixed size, or a hand-written version of the
  function.
- Stylelint already rejects `--mtf-sizing-N` in spacing properties. Review still catches what lint cannot see:
  - spacing hidden inside `calc()`, SCSS variables, maps or mixins;
  - `--mtf-sizing-space-N` used for a width, height or icon size, except inside `figure-size()` and a control size made of
    its content plus its own padding (InputNumber's square buttons match the field's height).
- An offset that lines text up with a fixed-size part (Timeline's text against its dot) uses that part's fixed
  `--mtf-sizing-N`, with a `stylelint-disable` comment that says so.
- `sizing-0` and `sizing-1` are allowed in spacing properties: there is no 1px spacing step, a 1px value is a hairline.
- A fixed floor is allowed when the spacing comes first: `max(var(--mtf-sizing-space-4), var(--mtf-sizing-4))` follows the
  space seed and never drops below 4px (room for a fixed ring).
- Borders take `--mtf-sizing-border` (1px in basic): borders, inset box-shadow borders, divider and connector lines, and
  every offset that steps over a border (`calc(-1 * var(--mtf-sizing-border))`, an inner radius minus the border).
  Thick dividers and active lines (Tab track, MenuList active line) take `--mtf-sizing-border-strong`. Divider sizes are
  multiples of the border: sm 1×, md 2×, lg 3×. Stylelint rejects `--mtf-sizing-1` or
  `-2` in `border`, `border-<side>`, a single-value `border(-<side>)-width` and inset `box-shadow` borders, and
  `--mtf-sizing-1` in `outline`. Focus rings, arrows drawn with borders and decorative rings keep their fixed `--mtf-sizing-N`.

## 4. Typography

Text styles come from `@include typography($step-or-role, $weight)`. Flag `font-size`/`line-height`/`font-weight` set from
separate tokens instead of the mixin.

Where the text comes from depends on whether the component has a size prop:

| Component                                                                  | Text from                                                             | Example                                             |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------- |
| Has a size prop: the text grows with the component (button, chip, select…) | The text scale `text-3xs … text-8xl` plus a weight, in the size table | `typography("text-#{$labelStep}", "strong")`        |
| Fixed size: the text is content (alert, modal title, data view, timeline)  | A role: `label-*`, `body-*`, `heading-*`, `display-*`                 | `typography("heading-h5")`, `typography("body-md")` |

- A text step has no weight of its own, so it always takes one (`regular`, `strong`, `stronger`…); the mixin fails the
  build without it.
- Flag a size table that uses a role (`typography("label-#{$size}")`); it must use the text scale. `npm run check:scss`
  catches a role with an interpolated step.
- Flag a fixed-size component that uses a text step; it takes the role that names what the text is: `label-*` for
  short UI text on controls and structure, `body-*` for content and values, `heading-*` for titles, `display-*` for
  hero and marketing text (never inside a library component).
- Size tables store only the step (`"sm"`, `"md"`) and add the prefix where the column is used
  (`typography("text-#{$step}", $weight)`). See css.md section 5.
- If a size needs a step the scale does not have, ask for it in the generator instead of borrowing a neighbor.
- Weight overrides use weight names only: `lightest, lighter, light, regular, strong, stronger, strongest`. Flag numeric
  weights.

## 5. Color

- Components never use `--mtf-color-palette-*`. Palette steps are hidden primitives; use a semantic token.
- Text: `text-stronger, text-strong, text-default, text-soft, text-softer`, `text-disabled`. On a solid intent fill use
  `on-{intent}` (`on-{intent}-soft` for its hover, e.g. an icon button on a filled card header); on images use
  `text-on-media`.
- Surfaces: `surface-canvas` (page), `surface-default` (card, panel), `surface-raised` (popover, dropdown, modal),
  `surface-sunken`, `surface-subtle`, `surface-disabled`, `surface-contrast` (tooltip, with `text-on-contrast`), `surface-opposite`.
- Intent tokens, by job:
  - `{intent}-solid`, `-solid-hover`, `-solid-active`: filled backgrounds;
  - `{intent}-soft`, `-soft-hover`, `-soft-active`: opaque light fills that are an object of their own (a neutral
    button, a chip, a badge, an alert background, a track); they keep their color on any surface, a colored bar too;
  - `{intent}-overlay`, `-overlay-hover`, `-overlay-active`: translucent layers over whatever is below (the hover and
    pressed state of a ghost/outline button, a menu option, a table row, a selected row, a range band, a drop zone).
    Flag a fill that uses an overlay token (it turns into the surface below on a colored area) and a hover layer that
    uses a soft token (it hides a colored row or bar instead of darkening it);
  - `{intent}-text`: colored text on a neutral surface;
  - `{intent}-border`: outlines and validation borders;
  - `{intent}-border-soft`: decorative edges (soft badge).
  - `{intent}-solid`: an alert's left edge, its color mark, like its icon.
- Flag an intent token used outside its job, e.g. `primary-solid` as text color on a white surface.
- An icon colored by a component's variant (alert icon, status icon) uses `{intent}-solid`, the same token as the
  variant's filled button, not `{intent}-text`.
- Field role (inputs, textarea, select, date picker…): `surface-field`, `text-field`, `text-field-placeholder`,
  `border-field`, `border-field-hover`, `border-field-focus`. Validation uses the intent borders directly (`danger-border`,
  `success-border`); disabled uses the global disabled tokens. Flag a field-like component that uses the generic text or
  border tokens instead of the field ones.
- Disabled controls: areas `surface-disabled`, lines `border-disabled`, labels `text-disabled`, and the fills and marks
  inside (Checkbox check, Radio disc, Switch knob, Slider fill and thumb ring) `text-disabled-soft`, so a disabled fill does
  not read as the neutral variant. Flag a disabled fill or mark on `text-disabled`.
- Dark mode is handled by the tokens (`light-dark()`). Flag component-level dark overrides: `@media (prefers-color-scheme)`,
  `[data-mtf-color-mode]` selectors, or separate dark variables inside a component.
- The mode is the page's (`data-mtf-color-mode` on `<html>` only). A component that shows an area in another scheme sets
  `data-mtf-surface` on it and provides the same value with `SurfaceProvider` (NavBar, MenuList, Popover, Carousel). Flag
  a component that sets `data-mtf-color-mode` on its own element.
- An overlay rendered in a portal and opened from an anchor repeats the surface of where it opens: it sets
  `data-mtf-surface` to `useSurface()` on its root, or wraps a root that takes no data attribute in `OverlaySurface`. Flag
  a new anchored overlay without it. Modals, drawers and toasts are page-level: they take none and wrap their content in
  `PageSurface`, so what opens inside them follows the page.

## 6. Elevation and radius

- Shadows: `box-shadow: var(--mtf-elevation-N)` directly.
- Radius: `--mtf-sizing-radius-sm | md | lg` for corners. Flag fixed sizing tokens used as a radius.
- `radius-round` is for shapes that are circles by definition (Avatar, Radio, Stepper and Timeline markers, round icon
  buttons, PinCode `circle`, the Badge dot and icon badge); it stays round in every theme. `radius-pill` is for pill
  shapes (`pill` props, the Badge, ProgressBar, Slider, Switch); it turns square in a theme whose radius seed is 0. Flag
  a pill shape on `radius-round` and a circle on `radius-pill`. `src/tests/pillRadius.e2e.spec.ts` checks the pills on every
  component story.

## 7. Color variants (`Variant`)

- The prop type is `Variant` from `src/lib/types.ts` (`neutral | primary | secondary | accent | info | success | warning |
danger`). Flag a component that redefines this union or uses `string`.
- Every variant gets its class, `neutral` included, and the TSX passes `variant` to the class list as is. Flag special cases
  such as `variant !== "neutral" && variant`.
- The default is a prop default, so a class is always present: `variant = "neutral"`, or another variant when the design
  asks for it (see below). Flag a component whose SCSS relies on "no variant class" for its default look, unless "no
  color" is a look of its own: Card has no default variant, its base rules are the plain card and `neutral` is the gray
  header.
- MenuList's `variant` is the menu's surface, not `Variant`: none (the plain menu, default), `primary`, `secondary`,
  `accent` (the menu filled, `on-{variant}` content) and `opposite` (`data-mtf-surface="opposite"`). Status colors
  (info, success, warning, danger) make no sense for a whole side menu.
- SCSS defines a rule for each variant, neutral included, usually from a map of variant to token that sets the property
  directly (ProgressCircle: `.primary .circle { stroke: … }`). See css.md section 4 for when a custom property is justified.
- A component may default to a variant other than neutral when the design asks for it (ProgressCircle: `primary`). Flag
  a change of default as a visible change the author must confirm.

## 8. Role tokens

- No component-named tokens (`--mtf-color-select-*`). A shared role token is allowed only when at least three component
  families use the role and it has its own states (the field group is the example). Flag new role groups that do not meet
  this.

## 9. Visible changes

Call out, without blocking, any change that alters what consumers see or pass: a different default variant, a renamed or
removed token, different sizes, a changed line height. The author decides whether it goes into the change log.
