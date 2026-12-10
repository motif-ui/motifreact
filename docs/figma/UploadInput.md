# UploadInput: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page                                           | `516:22`                     |
| Component set `UploadInput` (40 variants)      | `516:681`                    |
| Doc frame / Playground frame                   | `517:445` / `517:501`        |
| Sections: Documentation, Playground, Component | `516:23`, `516:24`, `516:25` |

## Properties

- Variants: `size` (md first) × `inputState` (noFile, waitingToUpload, uploading, uploaded, error; the code's
  `InputState`) × `state` (default; error, success, disabled with noFile; disabled, readOnly with uploaded).
  Booleans `download`, `fileAction`. Width 480.
- Field: 1px inside stroke not counted in layout (code: inset box-shadow), radius `sizing/radius/md`,
  `color/surface/field` + `color/border/field`; heights hug 24 · 32 · 40 · 48 from `labelArea` (padding
  `sizing/space` 4·8 … 10·20, gap the vertical padding).
- Buttons: `browseSlot` / `uploadSlot` frames give the 1px inset (code: margin `sizing/1`); `browseButton` and
  `uploadButton` `color/neutral/soft`, `color/neutral/text`, a `color/border/default` separator, outer corners
  `sizing/radius/md`, padding 0·paddingH, gap paddingV, icon `sizing/icon/{size}`, text `typography/text-{size}` strong.
  Browse is `color/text/disabled` while files upload or are on the server, and in disabled and readOnly.
- `label` `text-{size}` regular `color/text/field` (placeholder `color/text/field-placeholder`, disabled
  `color/text/disabled-soft`), truncated, not focusable (tabIndex -1: Browse is the tab stop); uploading
  shows ProgressBar sm instead. `labelSuffixWrapper`: IconButtons download, fileAction, delete; the error icon
  (`color/danger/solid`) or check_circle (`color/success/solid`).
- disabled: `color/border/disabled`, `color/surface/disabled`, separators and text `color/text/disabled`, no actions.
  readOnly: `color/border/soft`, `color/surface/subtle`, only download and fileAction.
- Spec: Size spec (sizes × noFile, waitingToUpload, uploaded); Color spec (noFile, waitingToUpload, uploaded × default,
  hover, focus): Browse hover `color/neutral/soft-hover` + `color/text/strong`, Upload hover `color/primary/solid` +
  `color/on-primary`, focus a 2px `color/focus-ring` stroke inside the button; field hover colors the actions (delete
  `color/danger/solid`, the others `color/primary/solid`), their focus is IconButton's ring. Scenarios "Several files"
  (the count labels, autoUpload=true, a failed file) and "Error messages": the error icon's Tooltip (md,
  bottomRight, text wrapped near the code's 300px) with one and several messages. Dark: every color follows its token.
- Frames inside the field do not clip, so IconButton focus rings (2px outside) show.
