import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import UploadList from "@/components/Upload/UploadList/UploadList";
import { FileType, FileValue } from "@/components/Upload/types";
import { Size4SM } from "../../../types";
import { InputValue } from "@/components/Form/types";
import { simulateDrop, simulateChooseFiles, renderExtUploadFileList, waitForSuccessfulUpload } from "@/components/Upload/testHelper";
import { formatBytes, shortenText } from "../../../../utils/utils";
import { MESSAGE } from "@/components/Upload/constants";
import { MOCK } from "../mock";
import { ReactNode } from "react";
import { mockXHRs, mockXHRWithResponse, t, runSnapshotDefaultsAndStandardPropsTest } from "../../../../utils/testUtils";
import { StandardPropsWithRef } from "../../../../lib/types";
import userEvent from "@testing-library/user-event";
import MotifProvider, { useMotifContext } from "../../../motif/context/MotifProvider";

describe("UploadList", () => {
  const renderExt = (ui: ReactNode) => {
    const getBrowseButton = () => screen.queryByText(t("g.browse"))?.parentElement as HTMLButtonElement;

    return {
      ...renderExtUploadFileList(ui),
      getBrowseButton,
    };
  };
  const SwitchToTurkish = () => {
    const { setLocale } = useMotifContext();
    return <button onClick={() => setLocale("tr")}>switch-to-tr</button>;
  };
  const requiredProps = { id: "uploadList", uploadRequest: MOCK.uploadRequest, deleteRequest: MOCK.deleteRequest };
  const serverFile = { id: "file-1", name: "server-doc.pdf", type: "application/pdf", size: 2048 };
  const serverFile2 = { id: "file-2", name: "server-img.png", type: "image/png", size: 4096 };

  beforeEach(() => mockXHRs());
  afterEach(() => jest.restoreAllMocks());

  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) =>
    renderExt(<UploadList {...requiredProps} {...props} />),
  );

  it("should be rendered with the given size in size prop", () => {
    const sizes: Size4SM[] = ["xs", "sm", "md", "lg"];
    for (const size of sizes) {
      const { container, getBrowseButton } = renderExt(<UploadList {...requiredProps} size={size} />);
      expect(container.firstElementChild).toHaveClass(size);
      expect(getBrowseButton()).toHaveClass(size);
      cleanup();
    }
  });

  it("should display error when error prop is true", () => {
    const { getDragArea } = renderExt(<UploadList {...requiredProps} error />);
    expect(getDragArea()).toHaveClass("error");
  });

  it("should display success when success prop is true", () => {
    const { getDragArea } = renderExt(<UploadList {...requiredProps} success />);
    expect(getDragArea()).toHaveClass("success");
  });

  it("should keep error styling after file is added", async () => {
    const { getDragArea, getInput } = renderExt(<UploadList {...requiredProps} error autoUpload={false} />);
    expect(getDragArea()).toHaveClass("error");
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getDragArea()).toHaveClass("error");
  });

  it("should keep success styling after file is added", async () => {
    const { getDragArea, getInput } = renderExt(<UploadList {...requiredProps} success autoUpload={false} />);
    expect(getDragArea()).toHaveClass("success");
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getDragArea()).toHaveClass("success");
  });

  it("should take no files when readOnly prop is true", async () => {
    const handleChange = jest.fn();
    const { getDragArea, getBrowseButton, getInput, getDeleteButton, getFileList } = renderExt(
      <UploadList {...requiredProps} readOnly autoUpload={false} onChange={handleChange} />,
    );
    expect(getDragArea()).toHaveClass("readOnly");
    expect(getDragArea()).not.toHaveClass("disabled");
    expect(getBrowseButton()).toBeDisabled();
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getFileList()).not.toBeInTheDocument();
    expect(getDeleteButton()).not.toBeInTheDocument();
    expect(screen.queryByText(t("g.upload"))).not.toBeInTheDocument();
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("should be rendered as disabled when disabled prop is true", async () => {
    const handleChange = (val?: InputValue) => {
      const files = val as FileType[];
      expect(files).toHaveLength(0);
    };
    const { getDragArea, getBrowseButton } = renderExt(<UploadList {...requiredProps} disabled onChange={handleChange} />);
    expect(getDragArea()).toHaveClass("disabled");
    expect(getBrowseButton()).toBeDisabled();

    await simulateDrop(getDragArea(), [MOCK.filePng2mb]);
  });

  it("should fire onChange event when any file is selected", async () => {
    const handleChange = jest.fn();
    const { getInput } = renderExt(<UploadList {...requiredProps} onChange={handleChange} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(handleChange).toHaveBeenCalled();
  });

  it("should fire onError event when any error is happened", async () => {
    const handleError = jest.fn();
    const { getInput } = renderExt(<UploadList {...requiredProps} onError={handleError} maxFile={1} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb]);

    expect(handleError).toHaveBeenCalled();
  });

  it("should only accept files of the given file types with accept prop", async () => {
    const { getInput, getFileItemFirst, getFileItemLast } = renderExt(
      <UploadList {...requiredProps} accept={["application/pdf"]} maxFile={2} />,
    );

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb]);

    const fileItem1 = getFileItemFirst();
    expect(fileItem1).toHaveTextContent(MOCK.filePng2mb.name);
    expect(fileItem1).toHaveTextContent(t(MESSAGE.MIME_TYPE, { acceptType: "application/pdf", fileType: "image/png" })); // Validation failed : File type PNG
    expect(fileItem1.childNodes[1].lastChild).toHaveClass("helperError");

    const fileItem2 = getFileItemLast();
    expect(fileItem2).toHaveTextContent(MOCK.filePdf1kb.name);
    await waitForSuccessfulUpload(fileItem2); // Successfully uploaded : File type PDF;
  });

  it("should validate each file with the given validate function and show the given error message if fails when customValidation prop is given", async () => {
    const errorMessage = "Seçilen dosya formatı hatalı. Uygun formatta dosya seçerek tekrar deneyiniz.";

    const customValidation = (file: File) => ({ isValid: file.type === "application/pdf", errorMessage });
    const { getInput, getFileItemFirst, getFileItemLast } = renderExt(
      <UploadList {...requiredProps} customValidation={customValidation} maxFile={2} />,
    );

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb]);
    const fileItem1 = getFileItemFirst();
    expect(fileItem1).toHaveTextContent(errorMessage); // Validation failed : File type PNG
    expect(fileItem1.childNodes[1].lastChild).toHaveClass("helperError");

    const fileItem2 = getFileItemLast();
    await waitForSuccessfulUpload(fileItem2); // Successfully uploaded : File type PDF;
  });

  it("should allow uploading as many files as specified with the maxFile prop", async () => {
    const { getInput, getFileItemFirst, getFileItemLast, getBrowseButton } = renderExt(<UploadList {...requiredProps} maxFile={1} />);
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb, MOCK.filePdf1kb]);

    const fileItem2 = getFileItemLast();
    expect(fileItem2).toHaveTextContent(MOCK.filePdf1kb.name);
    expect(fileItem2).toHaveTextContent(t(MESSAGE.MAX_FILE, { maxFile: 1, count: 1 }));
    expect(getBrowseButton()).toBeDisabled();

    const fileItem1 = getFileItemFirst();
    expect(fileItem1).toHaveTextContent(MOCK.fileJpeg1kb.name);
    await waitForSuccessfulUpload(fileItem1);
  });

  it("should not upload files whose file size is larger than given size in maxSize prop", async () => {
    const maxSize = 1000000;
    const expectedErrorMessage = t(MESSAGE.MAX_SIZE_ERROR, {
      maxSize: formatBytes(maxSize),
      fileName: shortenText(MOCK.filePng2mb.name, 30),
      fileSize: formatBytes(MOCK.filePng2mb.size),
    });
    const { getInput, getFileItemFirst } = renderExt(<UploadList {...requiredProps} maxSize={maxSize} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.filePng2mb.name);
    expect(fileItem).toHaveTextContent(expectedErrorMessage);
    expect(screen.queryByText(t(MESSAGE.UPLOAD_SUCCESS))).not.toBeInTheDocument();
  });

  it("should override maximum number of files error message when set explicitly", async () => {
    const maxFile = 2;
    const defaultErrorMessage = t(MESSAGE.MAX_FILE, { maxFile, count: maxFile });
    const messages = { maxFileMessage: "Maximum {{maxFile}} Files Could Be Uploaded" };
    const { getInput } = renderExt(<UploadList {...requiredProps} maxFile={maxFile} messages={messages} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileJpeg1kb]);

    expect(screen.queryByText(`Maximum ${maxFile} Files Could Be Uploaded`)).toBeInTheDocument();
    expect(screen.queryByText(defaultErrorMessage)).not.toBeInTheDocument();
  });

  it("should override maximum file size error message when set explicitly", async () => {
    const maxSize = 1;
    const defaultErrorMessage = t(MESSAGE.MAX_SIZE_ERROR, {
      maxSize: formatBytes(maxSize),
      fileName: shortenText(MOCK.filePng2mb.name, 30),
      fileSize: formatBytes(MOCK.filePng2mb.size),
    });
    const messages = { maxSizeMessage: "Test Max Size Message" };
    const { getInput } = renderExt(<UploadList {...requiredProps} maxSize={maxSize} messages={messages} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);

    expect(screen.queryByText(messages.maxSizeMessage)).toBeInTheDocument();
    expect(screen.queryByText(defaultErrorMessage)).not.toBeInTheDocument();
  });

  it("should override file mime type error message when set explicitly", async () => {
    const accept: string[] = ["application/pdf"];
    const defaultErrorMessage = t(MESSAGE.MIME_TYPE, { acceptType: "application/pdf", fileType: MOCK.fileJpeg1kb.type });
    const messages = { mimeTypeMessage: "Test Mime Type Message" };
    const { getInput } = renderExt(<UploadList {...requiredProps} accept={accept} messages={messages} />);

    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);
    expect(screen.queryByText(messages.mimeTypeMessage)).toBeInTheDocument();

    expect(screen.queryByText(defaultErrorMessage)).not.toBeInTheDocument();
  });

  it("should override upload fail error message when set explicitly", async () => {
    const xhrSpy = mockXHRs(500);
    const messages = { uploadFailMessage: "Test Upload Fail Message" };
    const { getInput } = renderExt(<UploadList {...requiredProps} messages={messages} />);

    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);
    await waitFor(() => {
      expect(screen.queryByText(messages.uploadFailMessage)).toBeInTheDocument();
      expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).not.toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should show a validation message given per locale in the active locale and follow a locale change", async () => {
    const messages = { maxFileMessage: { tr: "Maksimum {{maxFile}} dosya", en: "At most {{maxFile}} files" } };
    const { getInput } = renderExt(
      <MotifProvider locale="en">
        <SwitchToTurkish />
        <UploadList {...requiredProps} maxFile={2} messages={messages} />
      </MotifProvider>,
    );

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileJpeg1kb]);
    expect(screen.queryByText("At most 2 files")).toBeInTheDocument();

    await userEvent.click(screen.getByText("switch-to-tr"));
    expect(screen.queryByText("Maksimum 2 dosya")).toBeInTheDocument();
    expect(screen.queryByText("At most 2 files")).not.toBeInTheDocument();
  });

  it("should show an upload fail message given per locale in the active locale and follow a locale change", async () => {
    const xhrSpy = mockXHRs(500);
    const uploadFailMessage = { tr: "Yüklenemedi", en: "Could not upload" };
    const { getInput, getFileItemFirst } = renderExt(
      <MotifProvider locale="en">
        <SwitchToTurkish />
        <UploadList {...requiredProps} messages={{ uploadFailMessage }} />
      </MotifProvider>,
    );

    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(uploadFailMessage.en));

    await userEvent.click(screen.getByText("switch-to-tr"));
    expect(getFileItemFirst()).toHaveTextContent(uploadFailMessage.tr);

    xhrSpy.mockRestore();
  });

  it("should fall back to the default message when a message has no text for the active locale", async () => {
    const maxFile = 2;
    const messages = { maxFileMessage: { tr: "Maksimum {{maxFile}} dosya" } };
    const { getInput } = renderExt(<UploadList {...requiredProps} maxFile={maxFile} messages={messages} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileJpeg1kb]);
    expect(screen.queryByText(t(MESSAGE.MAX_FILE, { maxFile, count: maxFile }))).toBeInTheDocument();
  });

  it("should show the server-provided message when the server rejects an uploaded file", async () => {
    const message = "Uploaded file is rejected by the server.";
    const xhrSpy = mockXHRWithResponse(500, JSON.stringify({ status: "fail", message }));
    const { getInput, getFileItemFirst } = renderExt(<UploadList {...requiredProps} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitFor(() => {
      expect(getFileItemFirst()).toHaveTextContent(message);
      expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).not.toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should fall back to the default upload error message when the server response body isn't valid JSON", async () => {
    const xhrSpy = mockXHRWithResponse(500, "not json");
    const { getInput, getFileItemFirst } = renderExt(<UploadList {...requiredProps} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(t(MESSAGE.UPLOAD_ERROR)));

    xhrSpy.mockRestore();
  });

  it("should keep showing the server-provided message after the messages prop is passed as a new object reference", async () => {
    const message = "Uploaded file is rejected by the server.";
    const uploadFailMessage = "Generic upload fail message";
    const xhrSpy = mockXHRWithResponse(500, JSON.stringify({ status: "fail", message }));
    const { rerender, getInput, getFileItemFirst } = renderExt(<UploadList {...requiredProps} messages={{ uploadFailMessage }} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(message));

    // Same content, new object reference — simulates a parent re-render passing `messages` inline.
    rerender(<UploadList {...requiredProps} messages={{ uploadFailMessage }} />);
    expect(getFileItemFirst()).toHaveTextContent(message);
    expect(getFileItemFirst()).not.toHaveTextContent(uploadFailMessage);

    xhrSpy.mockRestore();
  });

  it("should not resurrect a stale server message after a retry fails with a network error and the messages prop reference changes", async () => {
    const message = "Uploaded file is rejected by the server.";
    const uploadFailMessage = "Generic upload fail message";
    const serverFailSpy = mockXHRWithResponse(500, JSON.stringify({ status: "fail", message }));
    const { rerender, getInput, getFileItemFirst } = renderExt(<UploadList {...requiredProps} messages={{ uploadFailMessage }} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(message));
    serverFailSpy.mockRestore();

    const networkFailSpy = mockXHRs(500); // fires the "error" event -> _transferFailed, unlike the server-response path above
    await userEvent.click(screen.queryByText("autorenew")!);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(uploadFailMessage));

    // Same content, new object reference — simulates a parent re-render passing `messages` inline.
    rerender(<UploadList {...requiredProps} messages={{ uploadFailMessage }} />);
    expect(getFileItemFirst()).toHaveTextContent(uploadFailMessage);
    expect(getFileItemFirst()).not.toHaveTextContent(message);

    networkFailSpy.mockRestore();
  });

  it("should not upload file when same file is already uploaded", async () => {
    const { getInput, getDragArea, getFileList, getBrowseButton, getFileItemFirst } = renderExt(
      <UploadList {...requiredProps} maxFile={2} />,
    );

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    await waitForSuccessfulUpload(getFileItemFirst());
    const fileList = getFileList();
    expect(fileList?.childNodes).toHaveLength(1);

    await simulateDrop(getDragArea(), [MOCK.filePng2mb]);
    expect(fileList?.childNodes).toHaveLength(1);
    expect(getBrowseButton()).not.toBeDisabled();
  });

  it("should upload files when files are dropped to the file drag area", async () => {
    const { getDragArea, getFileList, getFileItemFirst } = renderExt(<UploadList {...requiredProps} />);

    await simulateDrop(getDragArea(), [MOCK.filePng2mb]);

    const fileList = getFileList();
    expect(fileList?.childNodes).toHaveLength(1);
    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.filePng2mb.name);
    await waitForSuccessfulUpload(fileItem);
  });

  it("should not upload files automatically when autoUpload prop is false", async () => {
    const { getInput, getFileItemFirst } = renderExt(<UploadList {...requiredProps} autoUpload={false} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);

    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.filePng2mb.name);
    expect(fileItem).not.toHaveTextContent(t(MESSAGE.UPLOAD_SUCCESS));
    expect(fileItem).toHaveTextContent(t(MESSAGE.WAITING_TO_UPLOAD));
  });

  it("should allow files to be uploaded manually when autoUpload prop is false", async () => {
    const { getInput, getFileItemFirst, getUploadButton } = renderExt(<UploadList {...requiredProps} autoUpload={false} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    await userEvent.click(getUploadButton());

    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.filePng2mb.name);
    await waitForSuccessfulUpload(fileItem);
  });

  it("should delete the file from the list when delete icon of that file is clicked", async () => {
    const { getDragArea, getFileItemFirst, getBrowseButton, getDeleteButton, getFileList } = renderExt(<UploadList {...requiredProps} />);

    await simulateDrop(getDragArea(), [MOCK.filePng2mb]);
    expect(getBrowseButton()).toBeDisabled();

    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.filePng2mb.name);
    await waitForSuccessfulUpload(fileItem);

    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(getFileList()).not.toBeInTheDocument());
  });

  it("should automatically upload a file which was errored because the maximum number of file limit is reached, when an already uploaded file is deleted and autoUpload is true", async () => {
    const { getDragArea, getFileList, getFileItemFirst, getFileItemLast, getDeleteButton } = renderExt(<UploadList {...requiredProps} />);

    const initialFile1 = MOCK.filePng2mb;
    await simulateDrop(getDragArea(), [initialFile1, MOCK.filePdf1kb]);

    expect(getFileList()?.childNodes).toHaveLength(2);

    expect(getFileItemLast()).toHaveTextContent(MOCK.filePdf1kb.name);
    expect(getFileItemLast()).toHaveTextContent(t(MESSAGE.MAX_FILE, { maxFile: 1, count: 1 }));

    expect(getFileItemFirst()).toHaveTextContent(initialFile1.name);
    await waitForSuccessfulUpload(getFileItemFirst());

    await userEvent.click(getDeleteButton(0)); // delete success file
    await waitForSuccessfulUpload(getFileItemFirst());
    expect(getFileList()?.childNodes).toHaveLength(1);
    expect(getFileItemFirst()).toHaveTextContent(MOCK.filePdf1kb.name);
    expect(screen.queryByText(initialFile1.name)).not.toBeInTheDocument();
  });

  it("should show error and prevent uploading for exceeding files when more files than the maxFile prop is dropped and autoUpload is false", async () => {
    const maxFile = 2;
    const expectedErrorMessage = t(MESSAGE.MAX_FILE, { maxFile, count: maxFile });
    const { getDragArea, getFileList, getUploadButton, getFileItemLast } = renderExt(
      <UploadList {...requiredProps} maxFile={maxFile} autoUpload={false} />,
    );

    await simulateDrop(getDragArea(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileJpeg1kb]);

    expect(getFileList()?.childNodes).toHaveLength(3);
    expect(getFileItemLast()).toHaveTextContent(MOCK.fileJpeg1kb.name);
    expect(getFileItemLast()).toHaveTextContent(expectedErrorMessage);

    await userEvent.click(getUploadButton());
    await waitFor(() => {
      expect(getFileItemLast()).toHaveTextContent(MOCK.fileJpeg1kb.name);
      expect(getFileItemLast()).toHaveTextContent(expectedErrorMessage);
    });
  });

  it("should upload valid files and make the upload button disabled when autoUpload is false and more files than maxFile are added", async () => {
    const maxFile = 2;
    const { getDragArea, getUploadButton } = renderExt(<UploadList {...requiredProps} maxFile={maxFile} autoUpload={false} />);

    await simulateDrop(getDragArea(), [MOCK.filePdf1kb, MOCK.fileJpeg1kb, MOCK.fileTxt1kb]);
    await userEvent.click(getUploadButton());

    await waitFor(() => {
      expect(screen.queryAllByText(t(MESSAGE.UPLOAD_SUCCESS))).toHaveLength(maxFile);
      expect(getUploadButton()).toBeDisabled();
    });
  });

  it("should enable the upload button when one of the already-uploadeded files is deleted and autoUpload is false and waiting files have only maxFile exceed error", async () => {
    const maxFile = 2;
    const { getDragArea, getUploadButton, getDeleteButton } = renderExt(
      <UploadList {...requiredProps} maxFile={maxFile} autoUpload={false} />,
    );

    await simulateDrop(getDragArea(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileTxt1kb]);
    await userEvent.click(getUploadButton());
    expect(getUploadButton()).toBeDisabled();

    await waitFor(() => expect(screen.queryAllByText(t(MESSAGE.UPLOAD_SUCCESS))).toHaveLength(maxFile));
    await userEvent.click(getDeleteButton(0)); // delete a success file
    await waitFor(() => expect(getUploadButton()).not.toBeDisabled());
  });

  it("should keep the upload button as disabled when autoUpload is false and one of the maxFile-exceed-errored files are deleted", async () => {
    const maxFile = 2;
    const { getDragArea, getUploadButton, getDeleteButton } = renderExt(
      <UploadList {...requiredProps} maxFile={maxFile} autoUpload={false} />,
    );
    await simulateDrop(getDragArea(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileTxt1kb, MOCK.fileJpeg1kb]);

    const uploadButton = getUploadButton();
    await userEvent.click(uploadButton);
    await waitFor(() => expect(uploadButton).toBeDisabled());
    await userEvent.click(getDeleteButton(3)); // delete a failed file
    expect(uploadButton).toBeDisabled();
  });

  it("should allow user to retry uploading via re-upload button when a network error occurs", async () => {
    const xhrSpy = mockXHRs(500, 200);
    const { getInput, getFileItemFirst } = renderExt(<UploadList {...requiredProps} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);

    await waitFor(() => expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).toBeInTheDocument());

    const reloadButton = screen.queryByText("autorenew");
    await userEvent.click(reloadButton!);

    await waitForSuccessfulUpload(getFileItemFirst());
    expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).not.toBeInTheDocument();
    expect(reloadButton).not.toBeInTheDocument();

    xhrSpy.mockRestore();
  });

  it("should show error message when deleting a file from server fails", async () => {
    const xhrSpy = mockXHRs(200, 500);
    const { getInput, getDeleteButton, getFileItemFirst } = renderExt(<UploadList {...requiredProps} />);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(screen.queryByText(MOCK.filePdf1kb.name)).toBeInTheDocument();

    await waitForSuccessfulUpload(getFileItemFirst());
    await userEvent.click(getDeleteButton()); // delete success file
    await waitFor(() => expect(screen.queryByText(t(MESSAGE.DELETE_ERROR))).toBeInTheDocument());
    expect(getDeleteButton()).toBeInTheDocument();

    xhrSpy.mockRestore();
  });

  it("should render a single file given in the value prop", () => {
    const { getFileList, getFileItemFirst } = renderExt(<UploadList {...requiredProps} value={[serverFile]} />);
    expect(getFileList()?.childNodes).toHaveLength(1);
    expect(getFileItemFirst()).toHaveTextContent(serverFile.name);
    expect(getFileItemFirst()).toHaveTextContent(formatBytes(serverFile.size));
  });

  it("should render multiple files given in the value prop", () => {
    const { getFileList, getFileItemFirst, getFileItemLast } = renderExt(
      <UploadList {...requiredProps} value={[serverFile, serverFile2]} />,
    );
    expect(getFileList()?.childNodes).toHaveLength(2);
    expect(getFileItemFirst()).toHaveTextContent(serverFile.name);
    expect(getFileItemLast()).toHaveTextContent(serverFile2.name);
  });

  it("should color a row's actions while the row is hovered: delete danger, the others primary", async () => {
    const { getFileItemFirst, getDeleteButton } = renderExt(
      <UploadList {...requiredProps} value={[serverFile]} fileAction={{ icon: "visibility", onClick: jest.fn() }} />,
    );
    const deleteButton = () => getDeleteButton().closest("button");
    const actionButton = () => screen.getByText("visibility").closest("button");
    expect(deleteButton()).toHaveClass("neutral");
    expect(actionButton()).toHaveClass("neutral");
    await userEvent.hover(getFileItemFirst());
    expect(deleteButton()).toHaveClass("danger");
    expect(actionButton()).toHaveClass("primary");
    await userEvent.unhover(getFileItemFirst());
    expect(deleteButton()).toHaveClass("neutral");
  });

  it("should put the state class of the list on the file list, one at a time", () => {
    const { getFileList, rerender } = renderExt(<UploadList {...requiredProps} value={[serverFile]} error />);
    const listRoot = () => getFileList()?.parentElement;
    expect(listRoot()).toHaveClass("error");
    rerender(<UploadList {...requiredProps} value={[serverFile]} success />);
    expect(listRoot()).toHaveClass("success");
    rerender(<UploadList {...requiredProps} value={[serverFile]} readOnly error />);
    expect(listRoot()).toHaveClass("readOnly");
    expect(listRoot()).not.toHaveClass("error");
    // readOnly rows take no hover fill: the list is already tinted
    expect(getFileList()?.firstChild).toHaveClass("readOnly");
    rerender(<UploadList {...requiredProps} value={[serverFile]} disabled readOnly error />);
    expect(listRoot()).toHaveClass("disabled");
    expect(listRoot()).not.toHaveClass("readOnly");
    expect(listRoot()).not.toHaveClass("error");
  });

  it("should send a delete request and remove the file when the delete button is clicked for a value file", async () => {
    const { getFileList, getDeleteButton } = renderExt(<UploadList {...requiredProps} value={[serverFile]} />);
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(getFileList()).not.toBeInTheDocument());
  });

  it("should show a delete error and keep the action button visible when deleting a value file from the server fails", async () => {
    const xhrSpy = mockXHRs(500);
    const { getDeleteButton } = renderExt(
      <UploadList {...requiredProps} value={[serverFile]} fileAction={{ icon: "visibility", onClick: jest.fn() }} />,
    );
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(screen.queryByText(t(MESSAGE.DELETE_ERROR))).toBeInTheDocument());
    expect(screen.queryByText("visibility")).toBeInTheDocument();
    xhrSpy.mockRestore();
  });

  it("should preserve a value file's delete-error state when the value prop changes", async () => {
    const xhrSpy = mockXHRs(500);
    const { rerender, getFileList, getDeleteButton } = renderExt(<UploadList {...requiredProps} value={[serverFile]} maxFile={2} />);
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(screen.queryByText(t(MESSAGE.DELETE_ERROR))).toBeInTheDocument());

    rerender(<UploadList {...requiredProps} value={[serverFile, serverFile2]} maxFile={2} />);
    expect(getFileList()?.childNodes).toHaveLength(2);
    expect(screen.queryByText(t(MESSAGE.DELETE_ERROR))).toBeInTheDocument();
    xhrSpy.mockRestore();
  });

  it("should render the download button when onDownloadClick is provided in value", () => {
    const { unmount, getDownloadButton } = renderExt(<UploadList {...requiredProps} value={[serverFile]} />);
    expect(getDownloadButton()).not.toBeInTheDocument();
    unmount();
    renderExt(<UploadList {...requiredProps} value={[{ ...serverFile, onDownloadClick: jest.fn() }]} />);
    expect(getDownloadButton()).toBeInTheDocument();
  });

  it("should call onDownloadClick when the download button is clicked", async () => {
    const onDownloadClick = jest.fn();
    const { getDownloadButton } = renderExt(<UploadList {...requiredProps} value={[{ ...serverFile, onDownloadClick }]} />);
    await userEvent.click(getDownloadButton());
    expect(onDownloadClick).toHaveBeenCalledTimes(1);
  });

  it("should show only the download and action buttons when readOnly, and no buttons when disabled", async () => {
    const onClick = jest.fn();
    const onDownloadClick = jest.fn();
    const fileAction = { icon: "visibility", onClick } as const;
    const value = [{ ...serverFile, onDownloadClick }];
    const { getDownloadButton, getDeleteButton, rerender } = renderExt(
      <UploadList {...requiredProps} value={value} fileAction={fileAction} readOnly />,
    );
    expect(getDownloadButton()).toBeInTheDocument();
    expect(getDeleteButton()).not.toBeInTheDocument();
    await userEvent.click(screen.getByText("visibility"));
    await userEvent.click(getDownloadButton());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDownloadClick).toHaveBeenCalledTimes(1);
    onClick.mockClear();
    onDownloadClick.mockClear();

    rerender(<UploadList {...requiredProps} value={value} fileAction={fileAction} disabled />);
    expect(getDownloadButton()).not.toBeInTheDocument();
    expect(getDeleteButton()).not.toBeInTheDocument();
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();
  });

  it("should disable the action and download buttons for a file while its delete request is in flight", async () => {
    const xhrSpy = mockXHRs(200);
    const onClick = jest.fn();
    const onDownloadClick = jest.fn();
    const { getDeleteButton } = renderExt(
      <UploadList {...requiredProps} fileAction={{ icon: "visibility", onClick }} value={[{ ...serverFile, onDownloadClick }]} />,
    );
    fireEvent.click(getDeleteButton());
    expect(screen.getByText("visibility").parentElement).toBeDisabled();
    expect(screen.getByText("download").parentElement).toBeDisabled();
    fireEvent.click(screen.getByText("visibility"));
    fireEvent.click(screen.getByText("download"));
    expect(onClick).not.toHaveBeenCalled();
    expect(onDownloadClick).not.toHaveBeenCalled();
    await waitFor(() => expect(getDeleteButton()).not.toBeInTheDocument());
    xhrSpy.mockRestore();
  });

  it("should not disable another row's action and download buttons while a different file is being deleted", async () => {
    const xhrSpy = mockXHRs(200);
    const onClick = jest.fn();
    const onDownloadClick2 = jest.fn();
    const { getDeleteButton } = renderExt(
      <UploadList
        {...requiredProps}
        maxFile={2}
        fileAction={{ icon: "visibility", onClick }}
        value={[
          { ...serverFile, onDownloadClick: jest.fn() },
          { ...serverFile2, onDownloadClick: onDownloadClick2 },
        ]}
      />,
    );
    fireEvent.click(getDeleteButton(0));
    expect(screen.getAllByText("visibility")[0].parentElement).toBeDisabled();
    expect(screen.getAllByText("download")[0].parentElement).toBeDisabled();
    expect(screen.getAllByText("visibility")[1].parentElement).not.toBeDisabled();
    expect(screen.getAllByText("download")[1].parentElement).not.toBeDisabled();
    fireEvent.click(screen.getAllByText("visibility")[1]);
    fireEvent.click(screen.getAllByText("download")[1]);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ id: serverFile2.id }));
    expect(onDownloadClick2).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryAllByText("delete")).toHaveLength(1));
    xhrSpy.mockRestore();
  });

  it("should render the action button for every file only when fileAction is given", () => {
    const { unmount } = renderExt(<UploadList {...requiredProps} maxFile={2} value={[serverFile, serverFile2]} />);
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();
    unmount();

    renderExt(
      <UploadList
        {...requiredProps}
        maxFile={2}
        fileAction={{ icon: "visibility", onClick: jest.fn() }}
        value={[serverFile, serverFile2]}
      />,
    );
    expect(screen.getAllByText("visibility")).toHaveLength(2);
  });

  it("should call fileAction.onClick with the clicked file without internal props", async () => {
    const onClick = jest.fn<void, [FileValue]>();
    renderExt(
      <UploadList
        {...requiredProps}
        maxFile={2}
        fileAction={{ icon: "visibility", onClick }}
        value={[serverFile, { ...serverFile2, onDownloadClick: jest.fn() }]}
      />,
    );
    await userEvent.click(screen.getAllByText("visibility")[1]);
    expect(onClick).toHaveBeenCalledTimes(1);
    const file = onClick.mock.calls[0][0];
    expect(file).toEqual(
      expect.objectContaining({
        id: serverFile2.id,
        file: { name: serverFile2.name, type: serverFile2.type, size: serverFile2.size },
      }),
    );
    expect(file).not.toHaveProperty("download");
    expect(file).not.toHaveProperty("addedByValue");
  });

  it("should render the action button for a newly added file only after it is uploaded", async () => {
    const onClick = jest.fn<void, [FileValue]>();
    const { getInput, getFileItemFirst } = renderExt(
      <UploadList {...requiredProps} autoUpload={false} fileAction={{ icon: "visibility", onClick }} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();

    await userEvent.click(screen.getByText(t("g.upload")));
    await waitForSuccessfulUpload(getFileItemFirst());
    await userEvent.click(screen.getByText("visibility"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0].file.name).toBe(MOCK.filePdf1kb.name);
  });

  it("should disable the browse button when the maxFile limit is already reached by value files", () => {
    const { getBrowseButton } = renderExt(<UploadList {...requiredProps} value={[serverFile]} maxFile={1} />);
    expect(getBrowseButton()).toBeDisabled();
  });

  it("should not add a duplicate file when a chosen file matches a value file by name, size, and type", async () => {
    const matchingValueFile = { id: "server-pdf", name: MOCK.filePdf1kb.name, type: MOCK.filePdf1kb.type, size: MOCK.filePdf1kb.size };
    const { getFileList, getInput } = renderExt(<UploadList {...requiredProps} value={[matchingValueFile]} maxFile={2} />);
    expect(getFileList()?.childNodes).toHaveLength(1);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getFileList()?.childNodes).toHaveLength(1);
  });

  it("should upload only the new file when value prop is not undefined and a new file is browsed and added", async () => {
    const { getInput, getFileList, getFileItemFirst, getFileItemLast } = renderExt(
      <UploadList {...requiredProps} value={[serverFile]} maxFile={2} />,
    );
    expect(getFileList()?.childNodes).toHaveLength(1);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getFileList()?.childNodes).toHaveLength(2);
    await waitForSuccessfulUpload(getFileItemLast());

    expect(getFileItemLast()).toHaveTextContent(MOCK.filePdf1kb.name);
    expect(getFileItemLast()).toHaveTextContent(t(MESSAGE.UPLOAD_SUCCESS));

    expect(getFileItemFirst()).toHaveTextContent(serverFile.name);
    expect(getFileItemFirst()).toHaveTextContent(formatBytes(serverFile.size));
    expect(getFileItemFirst()).not.toHaveTextContent(t(MESSAGE.UPLOAD_SUCCESS));
  });

  it("should re-enable the browse button when the value file occupying the maxFile limit is deleted", async () => {
    const { getBrowseButton, getDeleteButton, getFileList } = renderExt(<UploadList {...requiredProps} value={[serverFile]} maxFile={1} />);
    expect(getBrowseButton()).toBeDisabled();

    await userEvent.click(getDeleteButton());
    await waitFor(() => {
      expect(getFileList()).not.toBeInTheDocument();
      expect(getBrowseButton()).not.toBeDisabled();
    });
  });

  it("should reflect value prop changes after mount", () => {
    const { rerender, getFileList } = renderExt(<UploadList {...requiredProps} value={[serverFile]} maxFile={2} />);
    expect(getFileList()?.childNodes).toHaveLength(1);

    rerender(<UploadList {...requiredProps} value={[serverFile, serverFile2]} maxFile={2} />);
    expect(getFileList()?.childNodes).toHaveLength(2);
    expect(getFileList()).toHaveTextContent(serverFile.name);
    expect(getFileList()).toHaveTextContent(serverFile2.name);
  });

  it("should fire onUpload with the uploaded files and parsed server response when upload succeeds", async () => {
    const xhrSpy = mockXHRWithResponse(200, JSON.stringify({ status: "success", message: "ok" }));
    const handleUpload = jest.fn<void, [FileType[], unknown]>();
    const { getInput } = renderExt(<UploadList {...requiredProps} onUpload={handleUpload} />);
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);

    await waitFor(() => expect(handleUpload).toHaveBeenCalledTimes(1));
    const [files, response] = handleUpload.mock.calls[0];
    expect(files).toHaveLength(1);
    expect(files[0]).toMatchObject({ file: { name: MOCK.fileJpeg1kb.name }, uploaded: true });
    expect(files[0].request).toBeUndefined();
    expect(response).toEqual({ status: "success", message: "ok" });
    xhrSpy.mockRestore();
  });

  it("should not fire onUpload when upload fails", async () => {
    const xhrSpy = mockXHRs(500);
    const handleUpload = jest.fn<void, [FileType[], unknown]>();
    const { getInput } = renderExt(<UploadList {...requiredProps} onUpload={handleUpload} />);
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);

    await waitFor(() => expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).toBeInTheDocument());
    expect(handleUpload).not.toHaveBeenCalled();
    xhrSpy.mockRestore();
  });
});
