# UploadList: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page                                           | `501:22`                     |
| Component set `UploadList` (48 variants)       | `501:1181`                   |
| Doc frame / Playground frame                   | `503:957` / `503:1013`       |
| Sections: Documentation, Playground, Component | `501:23`, `501:24`, `501:25` |

## Properties

- Variants: `size` (md first) × `state` (default, onDrag, inactive, readOnly, disabled, error, success) × `files`
  (true only with default, inactive, readOnly, disabled, error). Boolean `uploadButtonArea` (autoUpload=false) on the file
  variants of default and error.
- Zone (`dragArea`): 1px solid `color/border/field` frame inside, radius `sizing/radius/md`, `color/surface/subtle`;
  padding `sizing/space` paddingV · paddingH (xs 12·8, sm 16·12, md 20·16, lg 24·20), gap 4 · 6 · 8 · 10; Browse is
  Button primary solid of the size; info `typography/text-{xs,sm,sm,sm}` regular `color/text/soft`, right aligned.
- `dropTarget`: a dashed (3·3) 1px `color/border/default` rectangle 4px inside the zone, radius 0, constraints stretch
  (code: a dashed outline with offset `-space-4`). onDrag: `color/primary/border` and the zone `color/primary/overlay`.
- `fileList` continues the frame (sides and bottom, radius md at the bottom); a `color/border/soft` seam on top and
  `color/border/soft` lines between the `_UploadFileRow` instances; `uploadButtonArea`: space 8 padding, a
  `color/border/soft` top line, Button success solid "Upload" on the right.
- error / success color the frame; readOnly `color/border/soft` and a `color/surface/subtle` list, Browse disabled;
  disabled gray (`color/border/disabled`, `color/surface/disabled`, info `color/text/disabled`); inactive (maxFile
  reached, uploading) keeps the default look with Browse disabled and no hover.
- Translucent tokens (`border/soft`, `border/disabled`…) need the paint opacity set to the variable's alpha before
  binding, or the stroke renders opaque.
- readOnly info text `color/text/disabled`, as in disabled (code too).
- Spec: Size spec (sizes × files false/true), File rows · Size spec and File rows · Color spec (the `_UploadFileRow`
  tables, so a developer needs only this page). Scenarios "Picking and uploading" (picked and nothing to upload with
  autoUpload=false, uploading, uploadFail, abort) and "Errors and limits" (checkFail, deleteFail, deleting, maxFile
  reached, maxFile reached · drag). The info text follows the flow (Waiting to upload..., File is being uploaded...,
  the maxFile message on drag); the scenarios override it on the instance.
