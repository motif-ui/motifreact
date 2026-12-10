import { Markdown } from "@storybook/addon-docs/blocks";
import MessagesDoc from "./MessagesDoc.md?raw";
import UploadDoc from "./UploadDoc.md?raw";

// Examples are written with UploadList, so they are shown with the given component
const withComponent = (doc: string, component: string) => doc.replaceAll("UploadList", component);

/**
 * Docs of the messages prop, shared by the Upload components and InputFile.
 */
export const MessagesDocs = ({ component }: { component: string }) => <Markdown>{withComponent(MessagesDoc, component)}</Markdown>;

/**
 * Shared docs of the Upload components.
 */
export const UploadDocs = ({ component }: { component: string }) => (
  <>
    <MessagesDocs component={component} />
    <Markdown>{withComponent(UploadDoc, component)}</Markdown>
  </>
);
