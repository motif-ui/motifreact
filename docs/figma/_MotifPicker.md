# _MotifPicker: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page (Common Components)                       | `533:22`                     |
| Component set `_MotifPicker` (13 variants)     | `533:234`                    |
| Doc frame / Playground frame                   | `533:422` / `533:478`        |
| Sections: Documentation, Playground, Component | `533:23`, `533:24`, `533:25` |

## Properties

- The shared box of the pickers (code: `Motif/Pickers/Picker`). Variants `size` (md first) × `variant` (borderless
  first, the pickers' default; shadow, bordered), `fluid` (false; true only at md borderless); boolean `actions`
  (removeActionButtons=false). The pickers draw the same box around their
  content; `content` here is a placeholder.
- Width 190 · 266 · 342 · 418 in basic: seven day cells, six gaps, the padding and the border, so the code grows it with
  the space and border seeds. Figma cannot compute it, so the widths are fixed values (DateRangePicker: wide, twice).
  Padding and gap `sizing/space/4 · 8 · 12 · 16`, radius `sizing/radius/md`.
- shadow: `color/surface/raised` + effect `elevation/2`, no border. bordered: `color/surface/default` + 1px
  `color/border/default` inside (the inputs open their picker bordered). borderless: `color/surface/default`.
- actions: Clear (Button neutral) and OK (Button primary) of the size, right aligned, a `color/border/soft` top line
  with the gap as padding.
- Spec: Color spec with Light · Dark rows on the page canvas: shadow's `color/surface/raised` is a step lighter than
  the page in Dark, where the shadow barely reads (kept, user 2026-12-02).
- The code has one `variant`, so shadow and bordered do not combine.
