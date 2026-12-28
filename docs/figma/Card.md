# Card: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                                    |
| ---------------------------------------------- | ------------------------------------- |
| Page                                           | `618:22`                              |
| Component set `Card` (36 variants)             | `620:440`                             |
| Doc frame / Playground frame                   | `622:970` / `622:1026`                |
| Sections: Documentation, Playground, Component | `618:23`, `618:24`, `618:25`          |
| Spec tables (group)                            | in `618:25`: `spec tables` `647:4854` |
| Section Internal parts                         | `707:2526`                            |
| Part `_Card/ActionMenuItem` (3 variants)       | `707:2548`                            |
| Part `_Card/ActionMenu` (2 variants)           | `707:3046`                            |

## Properties

- Variants: `variant` (undefined, neutral, primary, secondary, accent, info, success, warning, danger) × `filled`
  (false, true; a boolean in the code) × `parts`
  (header, header + content; Figma only: the header alone or the whole card). Table: columns `variant` (undefined
  first: the code has no default), blocks `filled=false` and `filled=true`, rows `header` then `header + content` (user,
  2026-12-04), so the default instance is the header alone. A header-only card has no line under its header (the code draws it only when more follows).
- Booleans: header `showHeader`, `showIcon`, `showAvatar`, `showTitle`, `showSubtitle`, `showAction`, `image`,
  `image (imagePosition=right)`; content `showContent`, `contentImage`, `showContentTitle`, `showContentSubtitle`,
  `showContentText`, `contentLink`, `showChildren`; actions `showActions`, `contentActionButton`,
  `contentAlternateButton`, `contentActionLink`; surface `outlined` (the `border` layer), `elevated` (the `elevated`
  layer: `color/surface/raised` + `elevation/3`). Text: `title`, `subtitle`, `contentTitle`, `contentSubtitle`,
  `contentText`, `children`.
- Exposed instances: `headerIcon` (Icon, glyph swap and `variant` for iconVariant), `avatar`, `action` (IconButton
  glyph swap), `contentLink`, `actionButton`, `alternateButton`, `actionLink`.
- `buttonsPosition` and custom `buttons` are instance overrides on the `actions` frame.

## Decisions

- `action.items` opens `_Card/ActionMenu` under the header action: `placement` (bottom, top when there is no room below)
  with a caret at the action center, items `_Card/ActionMenuItem` (`state` default, hover, disabled; `label`, `showIcon`
  - `icon`). The hover is `color/neutral/overlay` (a layer). The caret ends on the list border and its fill covers only
    that line, so no line shows between them (like the code). Scenarios table `action.items`: three columns, open, open ·
    hovered (Profile) and open · disabled (both items); each menu has one item with an icon (Profile) and one without
    (Settings), the action icon is `more_vert`. A Design properties row lists the item fields.
- One component set built from frames, like Modal: no private parts (the header, content and actions change together
  with the variant, so parts would repeat the same variant axis).
- The card is a `surface` layer, the `elevated` layer, a clipping `body` frame (radius `sizing/radius/md`) and the
  `border` layer, so the elevated shadow is not clipped.
- Header and content titles `heading-h5` (user, 2026-12-04: one step up from h6, today they are 18px). Header:
  padding `sizing/layout/16` and gap `sizing/space/16`; undefined has a `sizing/1` `color/border/soft` bottom line; neutral is
  `color/neutral/soft`, the colors `color/{variant}/solid` with `color/on-{variant}` title, subtitle, icon and action
  glyph (`color/on-{variant}-soft` on hover, described on the set and the action row; the code sets it on the icon). Avatar lg: primary on undefined and neutral, neutral on the filled headers.
- `filled` (user, 2026-12-22): the `surface` layer takes `color/{variant}/soft` (`color/neutral/soft` for undefined), the
  header has no fill and no bottom line, the title and subtitle are `color/text/strong` and `color/text/soft`, the Avatar
  is primary and the action glyph `color/neutral/solid`; the buttons keep the variant, except neutral's action button,
  which is primary (a neutral one would blend into the card). The filled variants were cloned
  from the plain ones, then their property references and the Avatar were copied back from the plain variants.
- actionButton Button md solid in the variant (primary for undefined), alternateButton outline in the variant (neutral
  for undefined), both pill (`sizing/radius/pill`); actionLink Link md with a right icon.
- The header images are `sizing/80` wide and fill the header height (min `sizing/80`), cropped: the text sets the
  header's height, as in the code.
- ImageView images show as a cover fill on the instance's full-size `solid` layer (its `image` layer is hidden): an
  instance cannot move or stretch the nested image layer.
- Spec: Color spec, transposed (variants × Light · Dark). Scenarios, each row labelled with the props its cells share:
  Header (`variant=neutral`: title only, avatarText, avatarIcon, icon with iconVariant, icon with avatarText, image left
  and right; the note gives the render order: icon, then the Avatar), Content and buttonsPosition (`variant=neutral`),
  Surface (`variant=undefined`: outlined, elevated, both, filled). No Size spec (no sizes), no Examples.
- The header-only variants were cloned from the full ones; a clone loses its property references and exposed
  instances, so they were copied back by layer name.
