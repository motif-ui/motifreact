# InputFile: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                                                                |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| Page                                           | `735:1068`                                                        |
| Component set `InputFile` (36 variants)        | `735:1584`                                                        |
| Doc frame / Playground frame                   | `736:345` / `736:401`                                             |
| Sections: Documentation, Playground, Component | `735:1069`, `735:1070`, `735:1071`                                |
| Component table labels / spec tables (groups)  | in `735:1071`: `table labels` `735:1650`, `spec tables` `737:785` |

## Properties

- Variants: `size` (md first, xs, sm, lg) × `content` (empty, file, files) × `state` (default, error, success,
  disabled) × `pill` (false, true), sparse: rows empty, file, files, error, file + error, success, disabled, file +
  disabled, pill. Width 480 (the code fills its container).
- Built from UploadInput's parts: the field is a 1px inside stroke (code: inset box-shadow) on `color/surface/field`,
  `color/border/field`, radius `sizing/radius/md` (`pill`: `sizing/radius/round`, the Browse button's outer corners
  too); heights hug 24 · 32 · 40 · 48 from `labelArea` (padding `sizing/space` 4·8 … 10·20, gap the vertical padding).
- `browseButton`: `color/neutral/soft`, `color/neutral/text`, a `color/border/default` line on its right, inside the
  field (`browseSlot`, sizing/1); disabled `color/text/disabled` and `color/border/disabled`.
- `label`: `text-{size}` regular `color/text/field`, placeholder `color/text/field-placeholder` ("Select file"),
  disabled `color/text/disabled`, a disabled placeholder `color/text/disabled-soft`; several files show the count
  ("3 files selected").
- `labelSuffixWrapper`: delete (IconButton neutral), then the error (`color/danger/solid`) or check_circle
  (`color/success/solid`) icon; no delete when disabled or empty.

## Decisions

- Spec: Size spec (sizes × empty, file); Color spec (empty, file × default, hover, focus): Browse hover
  `color/neutral/soft-hover` + `color/text/strong` and delete danger (the hovered field, like UploadInput); focus a 2px
  `color/focus-ring` stroke inside Browse, the only tab stop (the label has tabIndex -1).
- Scenarios: "Error messages" (one invalid file; several files with invalid ones, multiple): the error icon's Tooltip
  (md, bottomRight), cells cloned from UploadInput's scenario, messages from en.json (mimeTypeError, maxSizeError).
- No Internal parts (the parts live in the variants, as on UploadInput); no Examples.
