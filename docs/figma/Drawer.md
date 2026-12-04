# Drawer: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                              |
| ---------------------------------------------- | ------------------------------- |
| Page                                           | `595:286`                       |
| Component set `Drawer` (12 variants)           | `595:412`                       |
| Doc frame / Playground frame                   | `596:224` / `596:280`           |
| Sections: Documentation, Playground, Component | `595:287`, `595:288`, `595:289` |

## Properties

- Variants: `position` (left, right, top, bottom) × `size` (md first; sm, lg). Width `sizing/320 · 480 · 760` for
  left and right (shown 360 high), height `sizing/256 · 400 · 600` for top and bottom (shown 760 wide): the code
  takes the screen's other dimension, at most 85% of it.
- Each variant is a clipped box with 40 of shadow room on the inner side only; the `drawer` frame inside carries the
  size tokens and the shadow, so the outer edges show none (they sit at the screen edge in code).
- As Modal: `color/surface/raised`, effect `elevation/4`, radius `sizing/radius/lg` on the inner edges only, no border,
  no line under the header.
- Header: `headerTitle` (text style heading-h5, `color/text/strong`) and `closeButton` (IconButton neutral, close,
  `sizing/icon/lg`), padding and gap 16. Content: padding 16 (includePadding), a `children` placeholder in body-md.
- Properties: text `title`; booleans `showTitle`, `closable`, `header` (code: shown when there is a title or a close
  button). includePadding=false is an override of the content padding (Scenarios).
- Scenarios: backdrop (`color/backdrop`) vs removeBackdrop on a page; header and padding combinations.
- Dark: every color follows its token.
