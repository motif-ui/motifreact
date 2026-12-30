## Custom Messages

The **messages** prop replaces the default validation messages of this component. A message can show the details of the
rejected file with `{{param}}` placeholders, the same syntax as the locale texts.

| Message           | Shown when                               | Placeholders                                  |
| ----------------- | ---------------------------------------- | --------------------------------------------- |
| `maxFileMessage`  | more files are selected than **maxFile** | `{{maxFile}}`                                 |
| `maxSizeMessage`  | a file is bigger than **maxSize**        | `{{maxSize}}`, `{{fileName}}`, `{{fileSize}}` |
| `mimeTypeMessage` | the type of a file is not in **accept**  | `{{acceptType}}`, `{{fileType}}`              |

- `{{maxSize}}` and `{{fileSize}}` are formatted, e.g. "4 MB".
- `{{fileName}}` is shortened to 30 characters.
- `{{acceptType}}` is the **accept** list joined with commas, e.g. "application/pdf,image/png".
- A placeholder that is not in the list of its message stays in the text as it is.
- A message that is not given falls back to the default text of the current locale.

#### Example

```tsx
import { UploadList } from "@motif-ui/react";

<UploadList
  maxSize={4_000_000}
  accept={["application/pdf", "image/png"]}
  messages={{
    maxFileMessage: "You can add at most {{maxFile}} files",
    maxSizeMessage: "{{fileName}} is {{fileSize}}, the limit is {{maxSize}}",
    mimeTypeMessage: "Only {{acceptType}} files are allowed, this one is {{fileType}}",
  }}
/>;
```

| Selected file         | Message                                                                   |
| --------------------- | ------------------------------------------------------------------------- |
| `report.pdf` (7.2 MB) | "report.pdf is 7.2 MB, the limit is 4 MB"                                 |
| `photo.gif`           | "Only application/pdf,image/png files are allowed, this one is image/gif" |

#### Messages per locale

A message can also be an object with a text per locale. The text of the active **MotifProvider** locale is shown, with the
same placeholders. A locale that is not in the object falls back to the default text of that locale.

```tsx
<UploadList
  messages={{
    maxFileMessage: {
      tr: "En fazla {{maxFile}} dosya ekleyebilirsiniz.",
      en: "You can add at most {{maxFile}} files.",
    },
  }}
/>;
```

#### Changing the defaults for the whole application

The default texts are the `upload.maxFileError`, `upload.maxSizeError` and `upload.mimeTypeError` locale texts, with the
same placeholders. To change them everywhere instead of on each component, give them to **MotifProvider**:

```tsx
import { MotifProvider } from "@motif-ui/react";

<MotifProvider locale={{ texts: { upload: { maxSizeError: "{{fileName}} is too big, the limit is {{maxSize}}" } } }}>
  <App />
</MotifProvider>;
```
