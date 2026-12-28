# UploadDragger: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page                                           | `513:22`                     |
| Component set `UploadDragger` (48 variants)    | `513:1485`                   |
| Doc frame / Playground frame                   | `514:1080` / `514:1136`      |
| Sections: Documentation, Playground, Component | `513:23`, `513:24`, `513:25` |

## Properties

- Variants: `size` (md first) × `state` (default, onDrag, inactive, readOnly, disabled, error, success) × `files`
  (true only with default, inactive, readOnly, disabled, error). Boolean `uploadButtonArea` (autoUpload=false) on the
  file variants of default, inactive and error.
- Zone (`dragArea`): 1px solid `color/border/field` frame inside, radius `sizing/radius/md`, `color/surface/subtle`;
  padding `sizing/layout` 20 · 24 · 28 · 32, gap `sizing/space` 2 · 4 · 6 · 8. `dragIcon` upload_file at
  `sizing/32 · 40 · 48 · 56`, `color/text/softer`. `dragTextGroup` padding and gap the zone's gap; `dragText`
  `typography/text-{size}` strong `color/text/default`, `dragInfo` `text-{xxs,xs,sm,md}` regular `color/text/soft`, both
  centered.
- `dropTarget`: a dashed (3·3) 1px `color/border/default` rectangle 4px inside the zone, radius 0, constraints stretch
  (code: a dashed outline with offset `-space-4`). onDrag: `color/primary/border`, the zone `color/primary/overlay`, the
  icon `color/primary/text`.
- `fileList` as in UploadList: the frame's sides and bottom, a `color/border/soft` seam and lines between the
  `_UploadFileRow` instances, `uploadButtonArea` with Button success solid "Upload".
- error / success color the frame; readOnly `color/border/soft`, icon and texts `color/text/disabled`, list
  `color/surface/subtle`; disabled gray; inactive (maxFile reached) fades the icon and texts to `color/text/disabled` like readOnly and the
  frame keeps `color/border/field`; no hover, drag or click.
- Spec: Size spec (sizes × files false/true), File rows · Size spec, File rows · Color spec. Scenarios "Picking and
  uploading" (picked and nothing to upload with autoUpload=false, uploading, uploadFail, abort) and "Errors and
  limits" (checkFail, deleteFail, deleting, maxFile reached).
