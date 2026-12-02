# _UploadFileRow: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page (Internal, after `_Doc`)                  | `496:22`                     |
| Component set `_UploadFileRow` (40 variants)   | `496:593`                    |
| Doc frame / Playground frame                   | `498:507` / `498:563`        |
| Sections: Documentation, Playground, Component | `496:23`, `496:24`, `496:25` |

## Properties

- A Figma building block for the file rows of UploadDragger and UploadList (code: `UploadFileList/components/Row`, not
  a component of its own), so its page is under Internal, not Common Components (user, 2026-12-02). Developers read
  the component pages: each list page repeats the row Size spec and Color spec.
- Variants: `size` (md first) × `status` (value, success, idle, uploading, uploadFail, abort, checkFail, deleteFail) and `readOnly`,
  `disabled` (status=value only). Booleans `download`, `fileAction`.
- Row: padding `sizing/space` gap · paddingH (xs 4·8, sm 6·12, md 8·16, lg 10·20), gap the vertical padding; name
  `typography/text-{xs,xs,sm,md}` strong `color/text/strong`; status `text-{xxs,xxs,xxs,xs}` regular, `color/text/soft`,
  `color/success/text` (success) or `color/danger/text` (uploadFail, checkFail, deleteFail); abort shows the size with retry and delete; deleteFail keeps the file's actions; uploading adds ProgressBar sm primary with space 8 above.
- Clip icon `attach_file` one icon size above the list (`sizing/icon/sm … xl`, code `largerIconSize`),
  `color/text/softer`. Actions: IconButton neutral of the list size (`sizing/icon/xs … lg`), the glyph swapped (download,
  visibility for fileAction, autorenew for retry, cancel_outline, delete).
- readOnly keeps only download and fileAction, fill `color/surface/subtle`; disabled has no actions, text and icon
  `color/text/disabled`, fill `color/surface/disabled`.
- Hover is not a variant: the Color spec fills the row `color/surface/subtle` and colors delete `color/danger/solid`,
  the other actions `color/primary/solid` (code: the IconButton variant); cancel stays neutral. readOnly and disabled rows
  take no hover fill (a readOnly list is already `color/surface/subtle`).
- Spec: Size spec (sizes × value, uploading, uploadFail) and Color spec (statuses × default, hover).
