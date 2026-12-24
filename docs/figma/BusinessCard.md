# BusinessCard: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                                    |
| ---------------------------------------------- | ------------------------------------- |
| Page                                           | `634:22`                              |
| Component set `BusinessCard` (16 variants)     | `634:4367`                            |
| Doc frame / Playground frame                   | `637:1156` / `637:1212`               |
| Sections: Documentation, Playground, Component | `634:23`, `634:24`, `634:25`          |
| Spec tables (group)                            | in `634:25`: `spec tables` `641:2793` |

## Properties

- Variants: `variant` (8, neutral default) × `solid` (false, true). Table: columns `variant`, rows `default` and
  `solid` (user, 2026-12-04). `position` is an instance override (the card's cross-axis alignment and the title and
  description text alignment), shown in Scenarios, not a variant axis.
- Booleans: `outline` (the `border` layer), `elevated` (the `elevated` layer: `color/surface/raised` + `elevation/3`),
  `image` (Avatar xxl), `icon`, `showTitle`, `showDescription`, `link`, `iconButton`. Text: `title`, `description`.
- Exposed instances: `icon` (glyph swap), `image`, `link`, `iconButton` (glyph swap).

## Decisions

- The card frame is `color/surface/default` with padding `sizing/layout/16` and gap `sizing/space/16`, radius `sizing/radius/md`; a
  `solid` layer carries the fill of a solid card, so the elevated layer (under it) keeps its shadow.
- Plain: icon `color/{variant}/solid` (the Icon's own variant), title `heading-h4` `color/text/strong`, description
  `body-md` `color/text/soft`, Link md, IconButton xxl neutral. Solid: `color/{variant}/solid` with `color/on-{variant}`
  title, description, icon, link and icon-button glyph (`color/on-{variant}-soft` on the icon button hover); neutral solid `color/neutral/soft` with the plain colors.
- Outline border `color/{variant}/border` (neutral `color/border/default`), independent of `solid`.
- Hover and focus (clickable, `onClick`) are overrides, not variants. Color spec: columns the variants, rows default,
  default · hover, solid, solid · hover, outline, outline · hover, elevated, elevated · hover (default and outline hover
  `color/{variant}/overlay` over the `color/surface/default` fill (two fills, as the code layers it), solid `color/{variant}/solid-hover` (neutral `color/neutral/soft-hover`), elevated
  `elevation/4`). Focus is one cell (`variant=neutral`): a 2px `color/focus-ring` ring 2px out, the same for every look.
- Scenarios, labelled with the shared props: Content (`variant=neutral`, `outline=true`: image, no icon, title ·
  description, title only, description only), position (center, left, right) and Surface (`variant=primary`: outline ·
  solid, elevated · solid, outline · elevated). No Size spec, no Examples.
- Doc Light & Dark: two cards per row (the sample frames wrap).
