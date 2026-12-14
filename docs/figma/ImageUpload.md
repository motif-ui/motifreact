# ImageUpload: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                                |
| ---------------------------------------------- | --------------------------------- |
| Page                                           | `521:22`                          |
| Component set `ImageUpload` (32 variants)      | `521:315`                         |
| Doc frame / Playground frame / Examples frame  | `522:230` / `522:286` / `522:606` |
| Sections: Documentation, Playground, Component | `521:23`, `521:24`, `521:25`      |

## Properties

- Variants: `size` (md first) × `status` (empty, onDrag, uploading, image, imageHover, checkFail, uploadFail,
  deleteFail). ImageUpload has no disabled or readOnly.
- Box (`dragArea`): `sizing/160 · 190 · 256 · 320` square, padding `sizing/space` 10 · 12 · 14 · 16, gap space 8, 1px
  solid `color/border/field`, radius md, `color/surface/subtle`; failed `color/danger/border`.
- Empty: `dropTarget` dashed (3·3) `color/border/default` 4px inside; `addIcon` add at `sizing/36 · 40 · 44 · 48` and
  `dragMessage` `text-{size}` strong, centered, both `color/text/softer`; onDrag `color/primary/*` and a
  `color/primary/overlay` box.
- Image: the thumbnail is an image fill (the ImageView sample). imageHover: a 50% black layer stands for the code's
  `filter: brightness(0.5)`; `iconContainer` (gap space 12) holds preview (IconButton primary) and delete (danger) at
  `sizing/icon/sm … xl`, each on a tile of `color/surface/default` at 80% (code: color-mix), radius md, padding space
  4 · 4 · 6 · 6. A failed file shows only delete on hover.
- Failed: imagesmode at `sizing/icon/xxl` and the name in `color/danger/*`; `errorMessage` under the box (space 6),
  `text-{size}` regular `color/danger/text`.
- Examples: the preview over the page: `color/backdrop`, the image, `closeBtn` (`sizing/24`, round,
  `color/surface/on-media-strong`, close icon `sizing/icon/sm` `color/text/on-media`) and `toolbar` (round,
  `color/surface/on-media-strong`, padding space 8·32, gap space 64, IconButtons negative: undo, redo, zoom_out,
  zoom_in, download). A Light and a Dark copy (explicit Semantic modes) show it over each page: the preview's own colors
  do not change, only the page under the backdrop does. On a dark page the toolbar and close button tiles blend into the backdrop and only
  their white icons show; kept as is (user, 2026-12-02).
- Spec: Size spec (sizes × empty, imageHover, uploadFail) and a Color spec with Light · Dark rows (explicit Semantic
  modes): the action tiles turn dark in Dark (color/surface/default at 80%); the dim is a filter, and the preview's
  tokens (backdrop, on-media) are the same in both modes.
