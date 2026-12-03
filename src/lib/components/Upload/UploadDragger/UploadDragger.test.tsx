import { FileType } from "@/components/Upload/types";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { Size4SM } from "../../../types";
import { simulateDrop, simulateChooseFiles, renderExtUploadFileList, waitForSuccessfulUpload } from "@/components/Upload/testHelper";
import { MESSAGE, STATUS } from "@/components/Upload/constants";
import UploadDragger from "@/components/Upload/UploadDragger/UploadDragger";
import { MOCK } from "../mock";
import { FileValue } from "@/components/Upload/types";
import { mockXHRs, mockXHRWithResponse, t, runSnapshotDefaultsAndStandardPropsTest } from "../../../../utils/testUtils";
import { StandardPropsWithRef } from "../../../../lib/types";
import { userEvent } from "@testing-library/user-event";
import { formatBytes, shortenText } from "../../../../utils/utils";

describe("UploadDragger", () => {
  const renderExt = renderExtUploadFileList;
  const requiredProps = { uploadRequest: MOCK.uploadRequest, deleteRequest: MOCK.deleteRequest };
  const serverFile = { id: "file-1", name: "server-doc.pdf", type: "application/pdf", size: 2048 };
  const serverFile2 = { id: "file-2", name: "server-img.png", type: "image/png", size: 4096 };

  beforeEach(() => mockXHRs());
  afterEach(() => jest.restoreAllMocks());

  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) =>
    renderExt(<UploadDragger {...requiredProps} {...props} />),
  );

  it("should be rendered with the given size in size prop", () => {
    const sizes: Size4SM[] = ["xs", "sm", "md", "lg"];
    for (const size of sizes) {
      const { container } = renderExt(<UploadDragger {...requiredProps} size={size} />);
      expect(container.firstElementChild).toHaveClass(size);
      cleanup();
    }
  });

  it("should display error when error prop is true", () => {
    const { getDragArea } = renderExt(<UploadDragger {...requiredProps} error />);
    expect(getDragArea()).toHaveClass("error");
  });

  it("should display success when success prop is true", () => {
    const { getDragArea } = renderExt(<UploadDragger {...requiredProps} success />);
    expect(getDragArea()).toHaveClass("success");
  });

  it("should be rendered as disabled when disabled prop is true", async () => {
    const handleChange = jest.fn();
    const { getDragArea } = renderExt(<UploadDragger {...requiredProps} disabled onChange={handleChange} />);
    expect(getDragArea()).toHaveClass("disabled");
    await simulateDrop(getDragArea(), [MOCK.filePng2mb]);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("should take no files when readOnly prop is true", async () => {
    const handleChange = jest.fn();
    const { getDragArea, getInput, getFileList } = renderExt(<UploadDragger {...requiredProps} readOnly onChange={handleChange} />);
    expect(getDragArea()).toHaveClass("readOnly");
    expect(getDragArea()).not.toHaveClass("disabled");
    await simulateDrop(getDragArea(), [MOCK.filePng2mb]);
    expect(handleChange).not.toHaveBeenCalled();

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(getFileList()).not.toBeInTheDocument();
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("should keep error styling after file is added", async () => {
    const { getDragArea, getInput } = renderExt(<UploadDragger {...requiredProps} error autoUpload={false} />);
    expect(getDragArea()).toHaveClass("error");
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getDragArea()).toHaveClass("error");
  });

  it("should keep success styling after file is added", async () => {
    const { getDragArea, getInput } = renderExt(<UploadDragger {...requiredProps} success autoUpload={false} />);
    expect(getDragArea()).toHaveClass("success");
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getDragArea()).toHaveClass("success");
  });

  it("should only accept files of the given file types with accept prop", async () => {
    const accept: string[] = ["application/pdf"];
    const expectedErrorMessage = t(MESSAGE.MIME_TYPE, { acceptType: "application/pdf", fileType: "image/png" });
    const { getInput, getFileItemFirst, getFileItemLast } = renderExt(<UploadDragger {...requiredProps} accept={accept} maxFile={2} />);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb, MOCK.filePng2mb]);
    expect(getFileItemFirst()).toHaveTextContent(MOCK.filePdf1kb.name);
    await waitForSuccessfulUpload(getFileItemFirst());

    const fileItem2 = getFileItemLast();
    expect(fileItem2).toHaveTextContent(MOCK.filePng2mb.name);
    expect(fileItem2).toHaveTextContent(expectedErrorMessage); // Validation failed : File type PNG
    expect(fileItem2.childNodes[1].lastChild).toHaveClass("helperError");
  });

  it("should validate each file with the given validate function and show the given error message if fails when customValidation prop is given", async () => {
    const errorMessage = "Seçilen dosya formatı hatalı. Uygun formatta dosya seçerek tekrar deneyiniz.";

    const customValidation = (file: File) => ({ isValid: file.type === "application/pdf", errorMessage });

    const { getInput, getFileItemFirst, getFileItemLast } = renderExt(
      <UploadDragger {...requiredProps} customValidation={customValidation} maxFile={2} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb, MOCK.filePng2mb]);
    await waitForSuccessfulUpload(getFileItemFirst());

    const fileItem2 = getFileItemLast();
    expect(fileItem2).toHaveTextContent(errorMessage); // Validation failed : File type PNG
    expect(fileItem2.childNodes[1].lastChild).toHaveClass("helperError");
  });

  it("should allow uploading as many files as specified with the maxFile prop", async () => {
    const maxFile = 1;
    const expectedErrorMessage = t(MESSAGE.MAX_FILE, { maxFile, count: maxFile });
    const { getInput, getFileItemFirst, getFileItemLast } = renderExt(<UploadDragger {...requiredProps} maxFile={maxFile} />);
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb, MOCK.fileTxt1kb]);

    await waitFor(() => {
      const fileItem1 = getFileItemFirst();
      expect(fileItem1).toHaveTextContent(MOCK.fileJpeg1kb.name);
      expect(fileItem1).toHaveTextContent(t(MESSAGE.UPLOAD_SUCCESS));
    });
    const fileItem2 = getFileItemLast();
    expect(fileItem2).toHaveTextContent(MOCK.fileTxt1kb.name);
    expect(fileItem2).toHaveTextContent(expectedErrorMessage);
  });

  it("should render the singular dragger info message when maxFile is 1", () => {
    renderExt(<UploadDragger {...requiredProps} maxFile={1} />);
    expect(screen.getByText(t(MESSAGE.DRAGGER_INFO, { count: 1 }))).toBeInTheDocument();
  });

  it("should render the plural dragger info message when maxFile is greater than 1", () => {
    renderExt(<UploadDragger {...requiredProps} maxFile={3} />);
    expect(screen.getByText(t(MESSAGE.DRAGGER_INFO, { count: 3 }))).toBeInTheDocument();
  });

  it("should render the singular dragger info message with size when maxFile is 1 and maxSize is given", () => {
    const maxSize = 500000;
    renderExt(<UploadDragger {...requiredProps} maxFile={1} maxSize={maxSize} />);
    expect(screen.getByText(t(MESSAGE.DRAGGER_INFO_WITH_SIZE, { count: 1, maxSize: formatBytes(maxSize) }))).toBeInTheDocument();
  });

  it("should render the plural dragger info message with size when maxFile is greater than 1 and maxSize is given", () => {
    const maxSize = 500000;
    renderExt(<UploadDragger {...requiredProps} maxFile={3} maxSize={maxSize} />);
    expect(screen.getByText(t(MESSAGE.DRAGGER_INFO_WITH_SIZE, { count: 3, maxSize: formatBytes(maxSize) }))).toBeInTheDocument();
  });

  it("should clamp a negative maxFile to 0 in the dragger info message", () => {
    renderExt(<UploadDragger {...requiredProps} maxFile={-2} />);
    expect(screen.getByText(t(MESSAGE.DRAGGER_INFO, { count: 0 }))).toBeInTheDocument();
  });

  it("should not upload files whose file size is larger than given size in maxSize prop", async () => {
    const maxSize = 500000;
    const expectedErrorMessage = t(MESSAGE.MAX_SIZE_ERROR, {
      maxSize: formatBytes(maxSize),
      fileName: shortenText(MOCK.fileGif1mb.name, 30),
      fileSize: formatBytes(MOCK.fileGif1mb.size),
    });
    const { getInput, getFileItemFirst } = renderExt(<UploadDragger {...requiredProps} maxSize={maxSize} />);
    await simulateChooseFiles(getInput(), [MOCK.fileGif1mb]);

    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.fileGif1mb.name);
    expect(fileItem).toHaveTextContent(expectedErrorMessage);
    expect(screen.queryByText(t(MESSAGE.UPLOAD_SUCCESS))).not.toBeInTheDocument();
  });

  it("should override maximum number of files error message when set explicitly", async () => {
    const maxFile = 2;
    const defaultErrorMessage = t(MESSAGE.MAX_FILE, { maxFile, count: maxFile });
    const messages = { maxFileMessage: "Test Max File Message" };
    const { getInput } = renderExt(<UploadDragger {...requiredProps} maxFile={maxFile} messages={messages} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileGif1mb]);

    expect(screen.queryByText(messages.maxFileMessage)).toBeInTheDocument();
    expect(screen.queryByText(defaultErrorMessage)).not.toBeInTheDocument();
  });

  it("should override maximum file size error message when set explicitly", async () => {
    const maxSize = 1;
    const defaultErrorMessage = t(MESSAGE.MAX_SIZE_ERROR, {
      maxSize: formatBytes(maxSize),
      fileName: shortenText(MOCK.filePng2mb.name, 30),
      fileSize: formatBytes(MOCK.filePng2mb.size),
    });
    const messages = { maxSizeMessage: "Maximum File Size Should Be %maxSize% MB But Got %fileSize%" };
    const { getInput } = renderExt(<UploadDragger {...requiredProps} maxSize={maxSize} messages={messages} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(screen.queryByText(messages.maxSizeMessage)).toBeInTheDocument();
    expect(screen.queryByText(defaultErrorMessage)).not.toBeInTheDocument();
  });

  it("should override file mime type error message when set explicitly", async () => {
    const accept: string[] = ["application/pdf"];
    const defaultErrorMessage = t(MESSAGE.MIME_TYPE, { acceptType: "application/pdf", fileType: MOCK.fileJpeg1kb.type });
    const messages = { mimeTypeMessage: "Test Mime Type Message" };
    const { getInput } = renderExt(<UploadDragger {...requiredProps} accept={accept} messages={messages} />);
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);
    expect(screen.queryByText(messages.mimeTypeMessage)).toBeInTheDocument();
    expect(screen.queryByText(defaultErrorMessage)).not.toBeInTheDocument();
  });

  it("should override upload fail error message when set explicitly", async () => {
    const mockXhr = mockXHRs(500);
    const messages = { uploadFailMessage: "Test Upload Fail Message" };
    const { getInput } = renderExt(<UploadDragger {...requiredProps} messages={messages} />);
    await simulateChooseFiles(getInput(), [MOCK.fileGif1mb]);
    await waitFor(() => {
      expect(screen.queryByText(messages.uploadFailMessage)).toBeInTheDocument();
      expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).not.toBeInTheDocument();
    });
    mockXhr.mockRestore();
  });

  it("should show the server-provided message when the server rejects an uploaded file", async () => {
    const message = "Uploaded file is rejected by the server.";
    const xhrSpy = mockXHRWithResponse(500, JSON.stringify({ status: "fail", message }));
    const { getInput, getFileItemFirst } = renderExt(<UploadDragger {...requiredProps} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitFor(() => {
      expect(getFileItemFirst()).toHaveTextContent(message);
      expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).not.toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should fall back to the default upload error message when the server response body isn't valid JSON", async () => {
    const xhrSpy = mockXHRWithResponse(500, "not json");
    const { getInput, getFileItemFirst } = renderExt(<UploadDragger {...requiredProps} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(t(MESSAGE.UPLOAD_ERROR)));

    xhrSpy.mockRestore();
  });

  it("should keep showing the server-provided message after the messages prop is passed as a new object reference", async () => {
    const message = "Uploaded file is rejected by the server.";
    const uploadFailMessage = "Generic upload fail message";
    const xhrSpy = mockXHRWithResponse(500, JSON.stringify({ status: "fail", message }));
    const { rerender, getInput, getFileItemFirst } = renderExt(<UploadDragger {...requiredProps} messages={{ uploadFailMessage }} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(message));

    // Same content, new object reference — simulates a parent re-render passing `messages` inline.
    rerender(<UploadDragger {...requiredProps} messages={{ uploadFailMessage }} />);
    expect(getFileItemFirst()).toHaveTextContent(message);
    expect(getFileItemFirst()).not.toHaveTextContent(uploadFailMessage);

    xhrSpy.mockRestore();
  });

  it("should not resurrect a stale server message after a retry fails with a network error and the messages prop reference changes", async () => {
    const message = "Uploaded file is rejected by the server.";
    const uploadFailMessage = "Generic upload fail message";
    const serverFailSpy = mockXHRWithResponse(500, JSON.stringify({ status: "fail", message }));
    const { rerender, getInput, getFileItemFirst } = renderExt(<UploadDragger {...requiredProps} messages={{ uploadFailMessage }} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(message));
    serverFailSpy.mockRestore();

    const networkFailSpy = mockXHRs(500); // fires the "error" event -> _transferFailed, unlike the server-response path above
    await userEvent.click(screen.queryByText("autorenew")!);
    await waitFor(() => expect(getFileItemFirst()).toHaveTextContent(uploadFailMessage));

    // Same content, new object reference — simulates a parent re-render passing `messages` inline.
    rerender(<UploadDragger {...requiredProps} messages={{ uploadFailMessage }} />);
    expect(getFileItemFirst()).toHaveTextContent(uploadFailMessage);
    expect(getFileItemFirst()).not.toHaveTextContent(message);

    networkFailSpy.mockRestore();
  });

  it("should not upload file when same file is already uploaded", async () => {
    const { getInput, getDragArea, getFileList } = renderExt(<UploadDragger {...requiredProps} maxFile={2} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    const fileList = getFileList();
    expect(fileList?.childNodes).toHaveLength(1);
    expect(fileList?.firstChild).toHaveTextContent(MOCK.filePng2mb.name);
    await simulateDrop(getDragArea(), [MOCK.filePng2mb]);
    expect(fileList?.childNodes).toHaveLength(1);
  });

  it("should upload files when files are dropped to the file drag area", async () => {
    const { getFileList, getFileItemFirst, getDragArea } = renderExt(<UploadDragger {...requiredProps} />);
    await simulateDrop(getDragArea(), [MOCK.filePng2mb]);
    expect(getFileList()?.childNodes).toHaveLength(1);
    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.filePng2mb.name);
    await waitForSuccessfulUpload(fileItem);
  });

  it("should not upload files automatically when autoUpload prop is false", async () => {
    const { getFileItemFirst, getInput } = renderExt(<UploadDragger {...requiredProps} autoUpload={false} />);
    await simulateChooseFiles(getInput(), [MOCK.fileGif1mb]);
    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.fileGif1mb.name);
    expect(fileItem).not.toHaveTextContent(t(MESSAGE.UPLOAD_SUCCESS));
    expect(fileItem).toHaveTextContent(t(MESSAGE.WAITING_TO_UPLOAD));
  });

  it("should allow files to be uploaded manually when autoUpload prop is false", async () => {
    const { getFileItemFirst, getInput, getUploadButton } = renderExt(<UploadDragger {...requiredProps} autoUpload={false} />);
    await simulateChooseFiles(getInput(), [MOCK.fileGif1mb]);
    const fileItem = getFileItemFirst();
    await userEvent.click(getUploadButton());
    expect(fileItem).toHaveTextContent(MOCK.fileGif1mb.name);
    await waitForSuccessfulUpload(fileItem);
  });

  it("should delete the file from the list when delete icon of that file is clicked", async () => {
    const { container, getFileList, getFileItemFirst, getDeleteButton } = renderExt(<UploadDragger {...requiredProps} />);
    const dragArea = container.firstElementChild?.firstChild;
    await simulateDrop(dragArea as Element, [MOCK.filePng2mb]);
    const fileList = getFileList();
    const fileItem = getFileItemFirst();
    expect(fileItem).toHaveTextContent(MOCK.filePng2mb.name);
    await waitForSuccessfulUpload(fileItem);
    expect(getDeleteButton()).toBeInTheDocument();

    await userEvent.click(getDeleteButton());
    await waitFor(() => {
      expect(getDeleteButton()).not.toBeInTheDocument();
      expect(fileList).not.toBeInTheDocument();
    });
  });

  it("should automatically upload a file which was errored because the maximum number of file limit is reached, when an already uploaded file is deleted and autoUpload is true", async () => {
    const { getDragArea, getFileList, getFileItemFirst, getFileItemLast, getDeleteButton } = renderExt(
      <UploadDragger {...requiredProps} />,
    );
    await simulateDrop(getDragArea(), [MOCK.filePng2mb, MOCK.fileGif1mb]);

    expect(getFileList()?.childNodes).toHaveLength(2);

    const fileItem2 = getFileItemLast();
    expect(fileItem2).toHaveTextContent(MOCK.fileGif1mb.name);
    expect(fileItem2).toHaveTextContent(t(MESSAGE.MAX_FILE, { maxFile: 1, count: 1 }));

    const fileItem1 = getFileItemFirst();
    expect(fileItem1).toHaveTextContent(MOCK.filePng2mb.name);
    await waitForSuccessfulUpload(fileItem1);

    await userEvent.click(getDeleteButton(0));
    await waitFor(() => {
      expect(getFileList()?.childNodes).toHaveLength(1);
      expect(getFileItemFirst()).toHaveTextContent(MOCK.fileGif1mb.name);
      expect(screen.queryByText(MOCK.filePng2mb.name)).not.toBeInTheDocument();
    });

    await waitForSuccessfulUpload(getFileItemFirst());
  });

  it("should show error and prevent uploading for exceeding files when more files than the maxFile prop is dropped and autoUpload is false", async () => {
    const maxFile = 1;
    const expectedErrorMessage = t(MESSAGE.MAX_FILE, { maxFile, count: maxFile });
    const { getDragArea, getFileList, getUploadButton } = renderExt(
      <UploadDragger {...requiredProps} maxFile={maxFile} autoUpload={false} />,
    );
    await simulateDrop(getDragArea(), [MOCK.fileGif1mb, MOCK.fileTxt1kb]);

    const fileList = getFileList();
    expect(fileList?.childNodes).toHaveLength(2);

    const fileItem = fileList?.childNodes[1];
    expect(fileItem).toHaveTextContent(MOCK.fileTxt1kb.name);
    expect(fileItem).toHaveTextContent(expectedErrorMessage);
    await userEvent.click(getUploadButton());
    await waitFor(() => {
      expect(fileItem).not.toHaveTextContent(t(MESSAGE.UPLOAD_SUCCESS));
      expect(fileItem).toHaveTextContent(expectedErrorMessage);
    });
  });

  it("should upload valid files and make the upload button disabled when autoUpload is false and more files than maxFile are added", async () => {
    const maxFile = 2;
    const { getDragArea, getUploadButton } = renderExt(<UploadDragger {...requiredProps} maxFile={maxFile} autoUpload={false} />);
    await simulateDrop(getDragArea(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileJpeg1kb]);

    const uploadButton = getUploadButton();
    await userEvent.click(uploadButton);
    expect(uploadButton).toBeDisabled();

    await waitFor(() => {
      expect(screen.queryAllByText(t(MESSAGE.UPLOAD_SUCCESS))).toHaveLength(maxFile);
    });
  });

  it("should enable the upload button when one of the already-uploadeded files is deleted and autoUpload is false and waiting files have only maxFile exceed error", async () => {
    const maxFile = 2;
    const { getDragArea, getUploadButton, getDeleteButton } = renderExt(
      <UploadDragger {...requiredProps} maxFile={maxFile} autoUpload={false} />,
    );
    await simulateDrop(getDragArea(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileGif1mb]);
    await userEvent.click(getUploadButton());
    expect(getUploadButton()).toBeDisabled();

    await waitFor(async () => {
      expect(screen.queryAllByText(t(MESSAGE.UPLOAD_SUCCESS))).toHaveLength(maxFile);
      await userEvent.click(getDeleteButton(1)); // delete a success file
    });
    await waitFor(() => expect(getUploadButton()).not.toBeDisabled());
  });

  it("should keep the upload button as disabled when autoUpload is false and one of the maxFile-exceed-errored files are deleted", async () => {
    const maxFile = 2;
    const { getDragArea, getUploadButton, getDeleteButton } = renderExt(
      <UploadDragger {...requiredProps} maxFile={maxFile} autoUpload={false} />,
    );
    await simulateDrop(getDragArea(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileTxt1kb, MOCK.fileGif1mb]);

    const uploadButton = getUploadButton();
    await userEvent.click(uploadButton);
    await waitFor(() => expect(uploadButton).toBeDisabled());
    await userEvent.click(getDeleteButton(2));
    expect(uploadButton).toBeDisabled();
  });

  it("should allow user to retry uploading via re-upload button when a network error occurs", async () => {
    const xhrSpy = mockXHRs(500, 200);

    const { getInput } = renderExt(<UploadDragger {...requiredProps} />);
    await simulateChooseFiles(getInput(), [MOCK.fileGif1mb]);

    await waitFor(() => {
      expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).toBeInTheDocument();
      fireEvent.click(screen.queryByText("autorenew")!);
    });

    await waitFor(() => {
      expect(screen.queryByText("autorenew")).not.toBeInTheDocument();
      expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).not.toBeInTheDocument();
      expect(screen.queryByText(t(MESSAGE.UPLOAD_SUCCESS))).toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should show error message in the file row when deleting a file from server fails", async () => {
    const xhrSpy = mockXHRs(200, 500);
    const { getDeleteButton, getInput } = renderExt(<UploadDragger {...requiredProps} />);
    await simulateChooseFiles(getInput(), [MOCK.fileGif1mb]);
    await waitFor(() => {
      fireEvent.click(getDeleteButton());
      expect(screen.queryByText(t(MESSAGE.DELETE_ERROR))).toBeInTheDocument();
    });
    xhrSpy.mockRestore();
  });

  it("should render a single file given in the value prop", () => {
    const { getFileList, getFileItemFirst } = renderExt(<UploadDragger {...requiredProps} value={[serverFile]} />);
    expect(getFileList()?.childNodes).toHaveLength(1);
    expect(getFileItemFirst()).toHaveTextContent(serverFile.name);
    expect(getFileItemFirst()).toHaveTextContent(formatBytes(serverFile.size));
  });

  it("should render multiple files given in the value prop", () => {
    const { getFileList, getFileItemFirst, getFileItemLast } = renderExt(
      <UploadDragger {...requiredProps} value={[serverFile, serverFile2]} />,
    );
    expect(getFileList()?.childNodes).toHaveLength(2);
    expect(getFileItemFirst()).toHaveTextContent(serverFile.name);
    expect(getFileItemLast()).toHaveTextContent(serverFile2.name);
  });

  it("should send a delete request and remove the file when the delete button is clicked for a value file", async () => {
    const { getFileList, getDeleteButton } = renderExt(<UploadDragger {...requiredProps} value={[serverFile]} />);
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(getFileList()).not.toBeInTheDocument());
  });

  it("should show a delete error and keep the action button visible when deleting a value file from the server fails", async () => {
    const xhrSpy = mockXHRs(500);
    const { getDeleteButton } = renderExt(
      <UploadDragger {...requiredProps} value={[serverFile]} fileAction={{ icon: "visibility", onClick: jest.fn() }} />,
    );
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(screen.queryByText(t(MESSAGE.DELETE_ERROR))).toBeInTheDocument());
    expect(screen.queryByText("visibility")).toBeInTheDocument();
    xhrSpy.mockRestore();
  });

  it("should render the download button when onDownloadClick is provided in value", () => {
    const { unmount, getDownloadButton } = renderExt(<UploadDragger {...requiredProps} value={[serverFile]} />);
    expect(getDownloadButton()).not.toBeInTheDocument();
    unmount();
    renderExt(<UploadDragger {...requiredProps} value={[{ ...serverFile, onDownloadClick: jest.fn() }]} />);
    expect(getDownloadButton()).toBeInTheDocument();
  });

  it("should call onDownloadClick when the download button is clicked", async () => {
    const onDownloadClick = jest.fn();
    const { getDownloadButton } = renderExt(<UploadDragger {...requiredProps} value={[{ ...serverFile, onDownloadClick }]} />);
    await userEvent.click(getDownloadButton());
    expect(onDownloadClick).toHaveBeenCalledTimes(1);
  });

  it("should show only the download and action buttons when readOnly, and no buttons when disabled", async () => {
    const onClick = jest.fn();
    const onDownloadClick = jest.fn();
    const fileAction = { icon: "visibility", onClick } as const;
    const value = [{ ...serverFile, onDownloadClick }];
    const { getDownloadButton, getDeleteButton, rerender } = renderExt(
      <UploadDragger {...requiredProps} value={value} fileAction={fileAction} readOnly />,
    );
    expect(getDownloadButton()).toBeInTheDocument();
    expect(getDeleteButton()).not.toBeInTheDocument();
    await userEvent.click(screen.getByText("visibility"));
    await userEvent.click(getDownloadButton());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDownloadClick).toHaveBeenCalledTimes(1);
    onClick.mockClear();
    onDownloadClick.mockClear();

    rerender(<UploadDragger {...requiredProps} value={value} fileAction={fileAction} disabled />);
    expect(getDownloadButton()).not.toBeInTheDocument();
    expect(getDeleteButton()).not.toBeInTheDocument();
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();
  });

  it("should disable the action and download buttons for a file while its delete request is in flight", async () => {
    const xhrSpy = mockXHRs(200);
    const onClick = jest.fn();
    const onDownloadClick = jest.fn();
    const { getDeleteButton } = renderExt(
      <UploadDragger {...requiredProps} fileAction={{ icon: "visibility", onClick }} value={[{ ...serverFile, onDownloadClick }]} />,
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
      <UploadDragger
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
    const { unmount } = renderExt(<UploadDragger {...requiredProps} maxFile={2} value={[serverFile, serverFile2]} />);
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();
    unmount();

    renderExt(
      <UploadDragger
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
      <UploadDragger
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
      <UploadDragger {...requiredProps} autoUpload={false} fileAction={{ icon: "visibility", onClick }} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();

    await userEvent.click(screen.getByText(t("g.upload")));
    await waitForSuccessfulUpload(getFileItemFirst());
    await userEvent.click(screen.getByText("visibility"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0].file.name).toBe(MOCK.filePdf1kb.name);
  });

  it("should disable the drag area when the maxFile limit is already reached by value files", () => {
    const { getDragArea } = renderExt(<UploadDragger {...requiredProps} value={[serverFile]} maxFile={1} />);
    expect(getDragArea()).toHaveClass("inactive");
    expect(getDragArea()).not.toHaveClass("disabled");
  });

  it("should not add a duplicate file when a dropped file matches a value file by name, size, and type", async () => {
    const matchingValueFile = { id: "server-pdf", name: MOCK.filePdf1kb.name, type: MOCK.filePdf1kb.type, size: MOCK.filePdf1kb.size };
    const { getFileList, getDragArea } = renderExt(<UploadDragger {...requiredProps} value={[matchingValueFile]} maxFile={2} />);
    expect(getFileList()?.childNodes).toHaveLength(1);
    await simulateDrop(getDragArea(), [MOCK.filePdf1kb]);
    expect(getFileList()?.childNodes).toHaveLength(1);
  });

  it("should upload only the new file when value prop is not undefined and a new file is browsed and added", async () => {
    const { getDragArea, getFileList, getFileItemFirst, getFileItemLast } = renderExt(
      <UploadDragger {...requiredProps} value={[serverFile]} maxFile={2} />,
    );
    expect(getFileList()?.childNodes).toHaveLength(1);

    await simulateDrop(getDragArea(), [MOCK.filePdf1kb]);
    expect(getFileList()?.childNodes).toHaveLength(2);
    await waitForSuccessfulUpload(getFileItemLast());

    expect(getFileItemLast()).toHaveTextContent(MOCK.filePdf1kb.name);
    expect(getFileItemLast()).toHaveTextContent(t(MESSAGE.UPLOAD_SUCCESS));

    expect(getFileItemFirst()).toHaveTextContent(serverFile.name);
    expect(getFileItemFirst()).toHaveTextContent(formatBytes(serverFile.size));
    expect(getFileItemFirst()).not.toHaveTextContent(t(MESSAGE.UPLOAD_SUCCESS));
  });

  it("should re-enable the drag area after deleting the value file that was filling the maxFile limit", async () => {
    const { getDragArea, getDeleteButton, getFileList } = renderExt(<UploadDragger {...requiredProps} value={[serverFile]} maxFile={1} />);
    expect(getDragArea()).toHaveClass("inactive");

    await userEvent.click(getDeleteButton());
    await waitFor(() => {
      expect(getFileList()).not.toBeInTheDocument();
      expect(getDragArea()).not.toHaveClass("inactive");
    });
  });

  it("should reflect value prop changes after mount", () => {
    const { rerender, getFileList } = renderExt(<UploadDragger {...requiredProps} value={[serverFile]} maxFile={2} />);
    expect(getFileList()?.childNodes).toHaveLength(1);

    rerender(<UploadDragger {...requiredProps} value={[serverFile, serverFile2]} maxFile={2} />);
    expect(getFileList()?.childNodes).toHaveLength(2);
    expect(getFileList()).toHaveTextContent(serverFile.name);
    expect(getFileList()).toHaveTextContent(serverFile2.name);
  });

  it("should fire onUpload with the uploaded files and parsed server response when upload succeeds", async () => {
    const xhrSpy = mockXHRWithResponse(200, JSON.stringify({ status: "success", message: "ok" }));
    const handleUpload = jest.fn<void, [FileType[], unknown]>();
    const { getInput } = renderExt(<UploadDragger {...requiredProps} onUpload={handleUpload} />);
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
    const { getInput } = renderExt(<UploadDragger {...requiredProps} onUpload={handleUpload} />);
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);

    await waitFor(() => expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).toBeInTheDocument());
    expect(handleUpload).not.toHaveBeenCalled();
    xhrSpy.mockRestore();
  });

  it("should list the selected file without uploading it or rendering the upload button when native is true", async () => {
    const xhrSpy = mockXHRs();
    const handleChange = jest.fn();
    const { getInput, getFileItemFirst } = renderExt(<UploadDragger native onChange={handleChange} />);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);

    expect(getFileItemFirst()).toHaveTextContent(formatBytes(MOCK.filePdf1kb.size));
    expect(getFileItemFirst()).not.toHaveTextContent(t(MESSAGE.WAITING_TO_UPLOAD));
    expect(screen.queryByText(t("g.upload"))).not.toBeInTheDocument();
    expect(xhrSpy).not.toHaveBeenCalled();
    expect(handleChange).toHaveBeenLastCalledWith([expect.objectContaining({ file: MOCK.filePdf1kb, status: STATUS.IDLE })]);
    xhrSpy.mockRestore();
  });

  it("should remove a value file without a delete request when native is true", async () => {
    const xhrSpy = mockXHRs();
    const { getFileList, getDeleteButton } = renderExt(<UploadDragger native value={[serverFile]} />);
    await userEvent.click(getDeleteButton());

    expect(getFileList()).not.toBeInTheDocument();
    expect(xhrSpy).not.toHaveBeenCalled();
    xhrSpy.mockRestore();
  });
});
