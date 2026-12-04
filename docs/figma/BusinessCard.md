# BusinessCard: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                                    |
| ---------------------------------------------- | ------------------------------------- |
| Page                                           | `634:22`                              |
| Component set `BusinessCard` (48 variants)     | `634:4367`                            |
| Doc frame / Playground frame                   | `637:1156` / `637:1212`               |
| Sections: Documentation, Playground, Component | `634:23`, `634:24`, `634:25`          |
| Spec tables (group)                            | in `634:25`: `spec tables` `638:3224` |

## Properties

- Variants: `variant` (8, neutral default) × `solid` (false, true) × `position` (center default, left, right). Table:
  columns `position`, blocks `solid=false` / `solid=true`, rows the variants.
- Booleans: `outline` (the `border` layer), `elevated` (the `elevated` layer: `color/surface/raised` + `elevation/3`),
  `image` (Avatar xxl), `icon`, `showTitle`, `showDescription`, `link`, `iconButton`. Text: `title`, `description`.
- Exposed instances: `icon` (glyph swap), `image`, `link`, `iconButton` (glyph swap).

## Decisions

- The card frame is `color/surface/default` with padding and gap `sizing/space/16`, radius `sizing/radius/md`; a
  `solid` layer carries the fill of a solid card, so the elevated layer (under it) keeps its shadow.
- Plain: icon `color/{variant}/solid` (the Icon's own variant), title `heading-h4` `color/text/strong`, description
  `body-md` `color/text/soft`, Link md, IconButton xxl neutral. Solid: `color/{variant}/solid` with `color/on-{variant}`
  title, description, icon, link and icon-button glyph; neutral solid `color/neutral/soft` with the plain colors.
- Outline border `color/{variant}/border` (neutral `color/border/default`), independent of `solid`.
- `position` sets the card's cross-axis alignment and the title and description text alignment.
- Hover and focus (clickable, `onClick`) are Color spec overrides, not variants: plain and outline `color/{variant}/soft`,
  solid `color/{variant}/solid-hover` (neutral `color/neutral/soft-hover`), focus a 2px `color/focus-ring` ring 2px out;
  elevated hover `elevation/4` in the Surface scenario.
- Spec: Color spec (variants × default · hover · focus; blocks solid=false, outline=true, solid=true). Scenarios,
  labelled with the shared props: Content (`variant=neutral`, with outline: image, no icon, title · description, title
  only) and Surface (`variant=primary`: outline, elevated, elevated · hover, outline · solid). No Size spec, no Examples.
