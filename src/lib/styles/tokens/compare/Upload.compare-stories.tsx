import type { Decorator, Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType, useEffect, useRef } from "react";
import { delay, http, HttpResponse } from "msw";
import UploadInput from "@/components/Upload/UploadInput";
import UploadDragger from "@/components/Upload/UploadDragger";
import UploadList from "@/components/Upload/UploadList";
import ImageUpload from "@/components/Upload/ImageUpload";
import { FileAction, FileObject, RequestSettings } from "@/components/Upload/types";
import { MOCK } from "@/components/Upload/mock";
import UploadInputBaseline from "./baseline/Upload/UploadInput";
import UploadDraggerBaseline from "./baseline/Upload/UploadDragger";
import UploadListBaseline from "./baseline/Upload/UploadList";
import ImageUploadBaseline from "./baseline/Upload/ImageUpload";
import { CompareSection, TokenCompare } from "./TokenCompare";

const SIZES = ["xs", "sm", "md", "lg"] as const;
// addFiles: files picked through the component's file input once it mounts · showActions: an image's hover actions, shown
type Props = Record<string, unknown> & { addFiles?: File[]; showActions?: boolean };
type AnyUpload = ComponentType<Props>;

const FAIL_URL = "/mock/compare/uploadFail";
const HANG_URL = "/mock/compare/uploadHang";
const failRequest: RequestSettings = { url: FAIL_URL, method: "POST" };
const hangRequest: RequestSettings = { url: HANG_URL, method: "POST", stallTimeout: 3_600_000 };

const FILES: FileObject[] = [
  { id: "1", name: "report.pdf", size: 120000, type: "application/pdf", onDownloadClick: () => undefined },
  { id: "2", name: "photo.png", size: 2400000, type: "image/png" },
];
const FILE_ACTION: FileAction = { icon: "visibility", onClick: () => undefined };
const IMAGE: FileObject = { id: "3", name: "lake.jpg", size: 80000, type: "image/jpeg", src: "https://picsum.photos/id/1036/400/400" };

const fileSection = (value: FileObject[], list: boolean): CompareSection<Props> => ({
  title: "Files",
  note: "Uploading stops at 40%; failures come from a mocked server.",
  rows: [
    { label: "uploaded (value)", props: { value, maxFile: 3 } },
    { label: "fileAction", props: { value, maxFile: 3, fileAction: FILE_ACTION } },
    ...(list ? [{ label: "max files reached", props: { value, maxFile: value.length } }] : []),
    { label: "validation error", props: { accept: ["image/png"], addFiles: [MOCK.filePdf1kb] } },
    { label: "waiting to upload", props: { autoUpload: false, addFiles: [MOCK.filePng2mb] } },
    { label: "uploading", props: { uploadRequest: hangRequest, addFiles: [MOCK.filePng2mb] } },
    { label: "upload failed", props: { uploadRequest: failRequest, addFiles: [MOCK.filePng2mb] } },
    ...(list
      ? [
          {
            label: "mixed",
            props: {
              value: [FILES[0]],
              maxFile: 5,
              autoUpload: false,
              accept: ["application/pdf", "image/jpeg"],
              addFiles: [MOCK.fileTxt1kb, MOCK.fileJpeg1kb],
            },
          },
        ]
      : []),
  ],
});

const fieldSections = (value: FileObject[], list: boolean): CompareSection<Props>[] => [
  {
    title: "Sizes",
    rows: SIZES.flatMap(size => [
      { label: `${size} · empty`, props: { size } },
      { label: `${size} · with files`, props: { size, value, maxFile: 3 } },
    ]),
  },
  fileSection(value, list),
  {
    title: "States",
    note: "disabled hides every file action, download too. readOnly keeps download and fileAction, not greyed.",
    rows: [
      { label: "disabled", props: { disabled: true } },
      { label: "disabled · with files", props: { disabled: true, value, maxFile: 3, fileAction: FILE_ACTION } },
      { label: "readOnly · with files", props: { readOnly: true, value, maxFile: 3, fileAction: FILE_ACTION } },
      { label: "error", props: { error: true } },
      { label: "success", props: { success: true } },
    ],
  },
];

const REQUESTS = { uploadRequest: MOCK.uploadRequest, deleteRequest: MOCK.deleteRequest };

const view = (Upload: AnyUpload) => {
  const Rendered = ({ addFiles, showActions, ...props }: Props) => {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
      if (!showActions) return;
      // :hover cannot be forced, so the hover look is set inline once the image is in
      const timer = setInterval(() => {
        const actions = ref.current?.querySelector<HTMLElement>('[class*="iconContainer"]');
        const content = ref.current?.querySelector<HTMLElement>('[class*="content"]');
        if (!actions || !content) return;
        actions.style.opacity = "1";
        content.style.filter = "brightness(0.5)";
        clearInterval(timer);
      }, 100);
      return () => clearInterval(timer);
    }, [showActions]);
    useEffect(() => {
      const input = ref.current?.querySelector<HTMLInputElement>('input[type="file"]');
      if (!addFiles || !input) return;
      const transfer = new DataTransfer();
      addFiles.forEach(file => transfer.items.add(file));
      input.files = transfer.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }, [addFiles]);
    return (
      <div ref={ref} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Upload {...REQUESTS} {...props} />
      </div>
    );
  };
  return Rendered;
};

// A request intercepted by the service worker sends no upload progress, so the hanging one reports 40% by hand
const WithUploadProgress: Decorator = Story => {
  useEffect(() => {
    const open = Reflect.get(XMLHttpRequest.prototype, "open");
    const send = Reflect.get(XMLHttpRequest.prototype, "send");
    const urls = new WeakMap<XMLHttpRequest, string>();
    XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, ...args: Parameters<typeof open>) {
      urls.set(this, args[1].toString());
      return open.apply(this, args);
    } as typeof open;
    XMLHttpRequest.prototype.send = function (this: XMLHttpRequest, body) {
      urls.get(this) === HANG_URL &&
        setTimeout(() => this.upload.dispatchEvent(new ProgressEvent("progress", { lengthComputable: true, loaded: 40, total: 100 })), 300);
      return send.call(this, body);
    };
    return () => {
      XMLHttpRequest.prototype.open = open;
      XMLHttpRequest.prototype.send = send;
    };
  }, []);
  return <Story />;
};

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/Upload",
  component: TokenCompare,
  decorators: [WithUploadProgress],
  parameters: {
    layout: "padded",
    msw: {
      handlers: [
        http.post(FAIL_URL, () => HttpResponse.json({ status: "fail", message: "The server rejected the file." }, { status: 500 })),
        http.post(HANG_URL, async () => {
          await delay("infinite");
          return HttpResponse.json({});
        }),
      ],
    },
  },
};

export default meta;

type Story = StoryObj<typeof TokenCompare>;

export const UploadInput_: Story = {
  name: "UploadInput",
  render: () => (
    <TokenCompare
      sections={fieldSections([FILES[0]], false)}
      current={view(UploadInputBaseline as AnyUpload)}
      next={view(UploadInput as AnyUpload)}
      columnWidth={400}
    />
  ),
};

export const UploadDragger_: Story = {
  name: "UploadDragger",
  render: () => (
    <TokenCompare
      sections={fieldSections(FILES, true)}
      current={view(UploadDraggerBaseline as AnyUpload)}
      next={view(UploadDragger as AnyUpload)}
      columnWidth={320}
    />
  ),
};

export const UploadList_: Story = {
  name: "UploadList",
  render: () => (
    <TokenCompare
      sections={fieldSections(FILES, true)}
      current={view(UploadListBaseline as AnyUpload)}
      next={view(UploadList as AnyUpload)}
      columnWidth={320}
    />
  ),
};

export const ImageUpload_: Story = {
  name: "ImageUpload",
  render: () => (
    <TokenCompare
      sections={[
        {
          title: "Sizes",
          rows: SIZES.flatMap(size => [
            { label: `${size} · empty`, props: { size } },
            { label: `${size} · image`, props: { size, value: IMAGE } },
            { label: `${size} · image hovered`, props: { size, value: IMAGE, showActions: true } },
          ]),
        },
        {
          title: "Files",
          note: "Uploading stops at 40%; failures come from a mocked server.",
          rows: [
            { label: "validation error", props: { maxSize: 1000, addFiles: [MOCK.filePng2mb] } },
            { label: "uploading", props: { uploadRequest: hangRequest, addFiles: [MOCK.filePng2mb] } },
            { label: "upload failed", props: { uploadRequest: failRequest, addFiles: [MOCK.filePng2mb] } },
          ],
        },
      ]}
      current={view(ImageUploadBaseline as AnyUpload)}
      next={view(ImageUpload as AnyUpload)}
      columnWidth={320}
    />
  ),
};
