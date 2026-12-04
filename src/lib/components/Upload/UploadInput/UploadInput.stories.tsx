import type { Meta, StoryObj } from "@storybook/nextjs";
import UploadInput from "@/components/Upload/UploadInput";
import { MIME_TYPES } from "@/components/Upload/constants";
import { serverValidationRequest, serverValidationMswParameters, WithFakeUploadProgress } from "../docs/serverValidationStory";
import {
  downloadStoryParameters,
  fileActionStoryParameters,
  FilePreviewStory,
  SAMPLE_FILE,
  SAMPLE_FILE_WITH_DOWNLOAD,
} from "../docs/fileActionStory";

const url = "https://httpbun.com/post";
const method = "POST";

const meta: Meta<typeof UploadInput> = {
  title: "Components/Upload Input",
  component: UploadInput,
  argTypes: {
    accept: { table: { defaultValue: { summary: MIME_TYPES.ALL } } },
    size: { table: { defaultValue: { summary: "md" } } },
    maxFile: { table: { defaultValue: { summary: "1" } } },
    fileAction: { table: { type: { summary: "{ icon: IconGlobalType; onClick: (file: FileValue) => void }" } } },
    autoUpload: { table: { defaultValue: { summary: "true" } } },
    native: { table: { defaultValue: { summary: "false" } } },
    value: {
      table: {
        type: {
          summary: "{ id: string; name: string; size: number; type: string; src?: string; onDownloadClick?: () => void; }[]",
        },
      },
    },
  },
  args: {
    uploadRequest: { url, method, headers: [{ key: "mtf", value: "ui" }] },
    deleteRequest: { url, method, headers: [{ key: "mtf", value: "ui" }] },
    accept: [MIME_TYPES.ALL],
  },
};

export default meta;
type Story = StoryObj<typeof UploadInput>;

export const Primary: Story = {};

export const ServerValidation: Story = {
  decorators: [WithFakeUploadProgress],
  parameters: serverValidationMswParameters,
  args: {
    uploadRequest: serverValidationRequest,
    deleteRequest: serverValidationRequest,
  },
};

export const Downloading: Story = {
  parameters: downloadStoryParameters("UploadInput"),
  args: {
    value: [SAMPLE_FILE_WITH_DOWNLOAD],
  },
};

export const FileAction: Story = {
  parameters: fileActionStoryParameters("UploadInput"),
  args: {
    value: [SAMPLE_FILE],
  },
  render: args => <FilePreviewStory>{fileAction => <UploadInput {...args} fileAction={fileAction} />}</FilePreviewStory>,
};
