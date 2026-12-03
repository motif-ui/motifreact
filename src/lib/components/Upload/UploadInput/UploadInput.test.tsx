import { FileType } from "@/components/Upload/types";
import { cleanup, fireEvent, render, screen, waitFor, waitForElementToBeRemoved } from "@testing-library/react";
import UploadInput from "@/components/Upload/UploadInput/UploadInput";
import { simulateChooseFiles } from "@/components/Upload/testHelper";
import { MESSAGE, STATUS } from "@/components/Upload/constants";
import Form from "@/components/Form/Form";
import FormField from "@/components/Form/FormFields/FormField";
import { MOCK } from "../mock";
import { FileValue } from "@/components/Upload/types";
import { userEvent } from "@testing-library/user-event";
import { InputSize } from "../../Form/types";
import { ReactNode } from "react";
import { mockXHRs, mockXHRWithResponse, t, runSnapshotDefaultsAndStandardPropsTest } from "../../../../utils/testUtils";
import { StandardPropsWithRef } from "../../../../lib/types";
import { formatBytes, shortenText } from "../../../../utils/utils";

describe("UploadInput", () => {
  const renderExt = (ui: ReactNode) => {
    const result = render(ui);

    const getInput = () => result.container.querySelector("input") as HTMLInputElement;

    const getFileItem = () => result.container.firstElementChild?.children[1] as HTMLElement;

    const getErrorIcon = () => screen.queryByText("error") as HTMLSpanElement;

    const getDeleteButton = () => screen.queryByText("delete") as HTMLButtonElement;

    const getDownloadButton = () => screen.queryByText("download") as HTMLButtonElement;

    const getUploadButton = () => screen.queryByText(t("g.upload")) as HTMLButtonElement;

    const getBrowseButton = () => screen.queryByText(t("g.browse")) as HTMLButtonElement;

    const actHoverToErrorIcon = async () => {
      await userEvent.hover(getErrorIcon());
    };

    const waitForSuccessfulUpload = async (numberOfFiles?: number) => {
      const progressBar = screen.queryByTestId("progressBar");
      !!progressBar && (await waitForElementToBeRemoved(progressBar));

      await waitFor(() => {
        expect(result.queryByTestId("progressBar")).not.toBeInTheDocument();
        numberOfFiles &&
          numberOfFiles > 1 &&
          expect(result.getByText(t("upload.filesUploaded", { count: numberOfFiles }))).toBeInTheDocument();
        expect(getErrorIcon()).not.toBeInTheDocument();
        expect(getDeleteButton()).toBeInTheDocument();
      });
    };

    const waitForUploadFailure = async () => {
      const progressBar = screen.queryByTestId("progressBar");
      !!progressBar && (await waitForElementToBeRemoved(progressBar));

      await waitFor(() => {
        expect(result.queryByTestId("progressBar")).not.toBeInTheDocument();
        expect(getErrorIcon()).toBeInTheDocument();
        expect(getDeleteButton()).toBeInTheDocument();
      });
    };

    return {
      ...result,
      getInput,
      getFileItem,
      getErrorIcon,
      getDeleteButton,
      getDownloadButton,
      getUploadButton,
      getBrowseButton,
      actHoverToErrorIcon,
      waitForSuccessfulUpload,
      waitForUploadFailure,
    };
  };
  const requiredProps = { uploadRequest: MOCK.uploadRequest, deleteRequest: MOCK.deleteRequest };
  const serverFile = { id: "file-1", name: "server-doc.pdf", type: "application/pdf", size: 2048 };
  const serverFile2 = { id: "file-2", name: "server-img.png", type: "image/png", size: 4096 };

  runSnapshotDefaultsAndStandardPropsTest(
    (props: StandardPropsWithRef<HTMLDivElement>) => renderExt(<UploadInput {...requiredProps} {...props} />),
    {
      assertDefaults: ({ container }) => expect(container.firstElementChild).toHaveClass("md"),
    },
  );

  it("should be rendered with the given size in size prop", () => {
    const sizes: InputSize[] = ["xs", "sm", "md", "lg"];
    sizes.forEach(size => {
      const { container, getBrowseButton } = renderExt(<UploadInput {...requiredProps} size={size} />);
      expect(container.firstElementChild).toHaveClass(size);
      expect(getBrowseButton().parentElement).toHaveClass(size);
      cleanup();
    });
  });

  it("should display error when error prop is true", () => {
    const { container } = render(<UploadInput {...requiredProps} error />);
    expect(container.firstElementChild).toHaveClass("error");
  });

  it("should display success when success prop is true", () => {
    const { container } = render(<UploadInput {...requiredProps} success />);
    expect(container.firstElementChild).toHaveClass("success");
  });

  it("should be rendered as disabled when disabled prop is true", () => {
    const { container, getBrowseButton, rerender, getFileItem, getDeleteButton } = renderExt(<UploadInput {...requiredProps} disabled />);
    expect(container.firstElementChild).toHaveClass("disabled");
    expect(getBrowseButton()).toBeDisabled();
    expect(screen.queryByText(t("upload.selectFile"))).toBeDisabled();

    rerender(<UploadInput {...requiredProps} value={[serverFile]} disabled />);
    expect(getFileItem()).toHaveTextContent(serverFile.name);
    expect(getDeleteButton()).not.toBeInTheDocument();
  });

  it("should be rendered as readOnly when readOnly prop is true", async () => {
    const handleChange = jest.fn();
    const { getInput, container, rerender, getFileItem, getDeleteButton } = renderExt(
      <UploadInput {...requiredProps} readOnly onChange={handleChange} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(container.firstElementChild).toHaveClass("readOnly");
    expect(container.firstElementChild).not.toHaveClass("disabled");
    expect(handleChange).not.toHaveBeenCalled();

    rerender(<UploadInput {...requiredProps} value={[serverFile]} readOnly onChange={handleChange} />);
    expect(getFileItem()).toHaveTextContent(serverFile.name);
    expect(getDeleteButton()).not.toBeInTheDocument();
  });

  it("should disable the upload button and not send a request when readOnly is toggled on after a file is already selected (autoUpload false)", async () => {
    const xhrSpy = mockXHRs();
    const { getInput, getUploadButton, rerender } = renderExt(<UploadInput {...requiredProps} autoUpload={false} />);

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getUploadButton()).not.toBeDisabled();

    rerender(<UploadInput {...requiredProps} autoUpload={false} readOnly />);
    expect(getUploadButton()).toBeDisabled();

    fireEvent.click(getUploadButton());
    expect(xhrSpy).not.toHaveBeenCalled();

    xhrSpy.mockRestore();
  });

  it("should fire onChange event when any file is selected", async () => {
    const handleChange = jest.fn();
    const { getInput } = renderExt(<UploadInput {...requiredProps} onChange={handleChange} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    //await waitForSuccessfulUpload();
    expect(handleChange).toHaveBeenCalled();
  });

  it("should fire onError event when an error occurs", async () => {
    const handleError = jest.fn();
    const { getInput } = renderExt(<UploadInput {...requiredProps} onError={handleError} maxFile={1} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb]);
    expect(handleError).toHaveBeenCalled();
  });

  it("should only accept files of the given file types with accept prop", async () => {
    const accept = ["application/pdf"];
    const { getInput, getFileItem, getErrorIcon, actHoverToErrorIcon } = renderExt(
      <UploadInput {...requiredProps} accept={accept} maxFile={2} autoUpload={false} />,
    );

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(getFileItem()).toHaveTextContent(MOCK.filePdf1kb.name);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(getFileItem()).toHaveTextContent(MOCK.filePng2mb.name);
    expect(getErrorIcon()).toBeInTheDocument();

    await actHoverToErrorIcon();
    expect(screen.getByText(t(MESSAGE.MIME_TYPE, { acceptType: "application/pdf", fileType: "image/png" }))).toBeInTheDocument();
  });

  it("should allow the number of files specified by the maxFile prop to be uploaded and not allow more files to be added", async () => {
    const xhrSpy = mockXHRs();
    const maxFile = 2;
    const { rerender, getInput, getBrowseButton, getUploadButton, waitForSuccessfulUpload } = renderExt(
      <UploadInput {...requiredProps} maxFile={maxFile} />,
    );

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb]);
    await waitForSuccessfulUpload(maxFile);
    expect(getBrowseButton()).toBeDisabled();

    rerender(<UploadInput {...requiredProps} maxFile={maxFile} autoUpload={false} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb]);
    fireEvent.click(getUploadButton());
    await waitForSuccessfulUpload(maxFile);
    expect(getBrowseButton()).toBeDisabled();
    expect(getUploadButton()).toBeDisabled();

    xhrSpy.mockRestore();
  });

  it("should not automatically upload files which is larger (in size) than the maxSize prop", async () => {
    const maxSize = 1000000;
    const { getInput, actHoverToErrorIcon, queryByTestId } = renderExt(<UploadInput {...requiredProps} maxSize={maxSize} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(queryByTestId("progressBar")).not.toBeInTheDocument();
    await actHoverToErrorIcon();
    expect(
      screen.queryByText(
        t(MESSAGE.MAX_SIZE_ERROR, {
          maxSize: formatBytes(maxSize),
          fileName: shortenText(MOCK.filePng2mb.name, 30),
          fileSize: formatBytes(MOCK.filePng2mb.size),
        }),
      ),
    ).toBeInTheDocument();
  });

  it("should render tooltip and pass the size prop to the tooltip when errors are present", async () => {
    const { getInput, actHoverToErrorIcon } = renderExt(<UploadInput {...requiredProps} maxSize={1000000} size="xs" />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    await actHoverToErrorIcon();
    expect(screen.queryByTestId("tooltipItem")).toBeInTheDocument();
    expect(screen.queryByTestId("tooltipItem")).toHaveClass("xs");
  });

  it("should not allow to upload files with file size larger than the maxSize prop when autoUpload is false", async () => {
    const maxSize = 1000000;
    const { getInput, actHoverToErrorIcon, getUploadButton } = renderExt(
      <UploadInput {...requiredProps} maxSize={maxSize} autoUpload={false} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(getUploadButton()).toBeDisabled();
    await actHoverToErrorIcon();
    expect(
      screen.queryByText(
        t(MESSAGE.MAX_SIZE_ERROR, {
          maxSize: formatBytes(maxSize),
          fileName: shortenText(MOCK.filePng2mb.name, 30),
          fileSize: formatBytes(MOCK.filePng2mb.size),
        }),
      ),
    ).toBeInTheDocument();
  });

  it("should override maximum number of files error message when set explicitly", async () => {
    const defaultErrorMessage = t(MESSAGE.MAX_FILE, { maxFile: 2, count: 2 });
    const messages = { maxFileMessage: "Test max file message" };
    const { getInput, actHoverToErrorIcon } = renderExt(
      <UploadInput {...requiredProps} maxFile={2} messages={messages} autoUpload={false} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb, MOCK.fileJpeg1kb]);
    await actHoverToErrorIcon();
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
    const messages = { maxSizeMessage: "Test max size message" };
    const { getInput, actHoverToErrorIcon } = renderExt(
      <UploadInput {...requiredProps} maxSize={maxSize} messages={messages} autoUpload={false} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    await actHoverToErrorIcon();
    expect(screen.queryByText(messages.maxSizeMessage)).toBeInTheDocument();
    expect(screen.queryByText(defaultErrorMessage)).not.toBeInTheDocument();
  });

  it("should override file mime type error message when set explicitly", async () => {
    const accept = ["application/pdf"];
    const defaultErrorMessage = t(MESSAGE.MIME_TYPE, { acceptType: accept.toString(), fileType: MOCK.fileJpeg1kb.type });
    const messages = { mimeTypeMessage: "File Type Should Be %acceptType% But Got %fileType%" };
    const { getInput, actHoverToErrorIcon } = renderExt(
      <UploadInput {...requiredProps} accept={accept} messages={messages} autoUpload={false} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);
    await actHoverToErrorIcon();
    expect(screen.queryByText(messages.mimeTypeMessage)).toBeInTheDocument();
    expect(screen.queryByText(defaultErrorMessage)).not.toBeInTheDocument();
  });

  it("should override upload fail error message when set explicitly", async () => {
    const xhrSpy = mockXHRs(500);

    const messages = { uploadFailMessage: "Test file upload error message" };
    const { getInput, actHoverToErrorIcon, waitForUploadFailure } = renderExt(<UploadInput {...requiredProps} messages={messages} />);
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);

    await waitForUploadFailure();
    await actHoverToErrorIcon();
    await waitFor(() => {
      expect(screen.queryByText(messages.uploadFailMessage)).toBeInTheDocument();
      expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).not.toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should show the server-provided message when the server rejects an uploaded file", async () => {
    const message = "Uploaded file is rejected by the server.";
    const xhrSpy = mockXHRWithResponse(500, JSON.stringify({ status: "fail", message }));
    const { getInput, actHoverToErrorIcon, waitForUploadFailure } = renderExt(<UploadInput {...requiredProps} />);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);

    await waitForUploadFailure();
    await actHoverToErrorIcon();
    await waitFor(() => {
      expect(screen.queryByText(message)).toBeInTheDocument();
      expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).not.toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should fall back to the default upload error message when the server response body isn't valid JSON", async () => {
    const xhrSpy = mockXHRWithResponse(500, "not json");
    const { getInput, actHoverToErrorIcon, waitForUploadFailure } = renderExt(<UploadInput {...requiredProps} />);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);

    await waitForUploadFailure();
    await actHoverToErrorIcon();
    await waitFor(() => expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).toBeInTheDocument());

    xhrSpy.mockRestore();
  });

  it("should keep showing the server-provided message after the messages prop is passed as a new object reference", async () => {
    const message = "Uploaded file is rejected by the server.";
    const uploadFailMessage = "Generic upload fail message";
    const xhrSpy = mockXHRWithResponse(500, JSON.stringify({ status: "fail", message }));
    const { rerender, getInput, actHoverToErrorIcon, waitForUploadFailure } = renderExt(
      <UploadInput {...requiredProps} messages={{ uploadFailMessage }} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);

    await waitForUploadFailure();
    await actHoverToErrorIcon();
    await waitFor(() => expect(screen.queryByText(message)).toBeInTheDocument());

    // Same content, new object reference — simulates a parent re-render passing `messages` inline.
    rerender(<UploadInput {...requiredProps} messages={{ uploadFailMessage }} />);
    await actHoverToErrorIcon();
    await waitFor(() => {
      expect(screen.queryByText(message)).toBeInTheDocument();
      expect(screen.queryByText(uploadFailMessage)).not.toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should delete all uploaded files when delete icon is clicked", async () => {
    const xhrSpy = mockXHRs();
    const { getInput, getDeleteButton, waitForSuccessfulUpload, queryByText } = renderExt(<UploadInput {...requiredProps} maxFile={2} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb, MOCK.filePdf1kb]);
    await waitForSuccessfulUpload(2);

    await userEvent.click(getDeleteButton());
    await waitFor(() => {
      expect(getDeleteButton()).not.toBeInTheDocument();
      expect(queryByText(t("upload.filesUploaded", { count: 2 }))).not.toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should not render the upload button when already-uploaded files are deleted and autoUpload is false ", async () => {
    const xhrSpy = mockXHRs();
    const { getInput, queryByText, getUploadButton, getDeleteButton, waitForSuccessfulUpload } = renderExt(
      <UploadInput {...requiredProps} autoUpload={false} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(queryByText(MOCK.filePng2mb.name)).toBeInTheDocument();

    fireEvent.click(getUploadButton());
    await waitForSuccessfulUpload();

    fireEvent.click(getDeleteButton());
    await waitFor(() => expect(queryByText(MOCK.filePng2mb.name)).not.toBeInTheDocument());
    expect(getUploadButton()).not.toBeInTheDocument();

    xhrSpy.mockRestore();
  });

  it("should display error message when a network error occurred during the upload process", async () => {
    const xhrSpy = mockXHRs(500);
    const { getInput, actHoverToErrorIcon, waitForUploadFailure } = renderExt(<UploadInput {...requiredProps} />);
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    await waitForUploadFailure();
    await actHoverToErrorIcon();
    expect(screen.queryByText(t(MESSAGE.UPLOAD_ERROR))).toBeInTheDocument();
    xhrSpy.mockRestore();
  });

  it("should show error message when deleting a file from server fails", async () => {
    const xhrSpy = mockXHRs(200, 500);
    const { getInput, getDeleteButton, waitForSuccessfulUpload } = renderExt(<UploadInput {...requiredProps} />);

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    await waitForSuccessfulUpload();
    await userEvent.click(getDeleteButton());
    await waitFor(() => {
      expect(getDeleteButton()).toBeInTheDocument();
      expect(screen.queryByText(MOCK.filePng2mb.name)).toBeInTheDocument();
    });

    xhrSpy.mockRestore();
  });

  it("should render the delete icon when a file is selected regardless of the upload or error state", async () => {
    const xhrSpy = mockXHRs();
    const { rerender, getInput, getFileItem, getDeleteButton, queryByText, waitForSuccessfulUpload } = renderExt(
      <UploadInput {...requiredProps} accept={["application/pdf"]} />,
    );

    // Error scenario
    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(getFileItem().lastChild?.lastChild).toHaveTextContent("error");
    expect(getDeleteButton()).toBeInTheDocument();

    await userEvent.click(getDeleteButton());
    await waitFor(() => {
      expect(getDeleteButton()).not.toBeInTheDocument();
      expect(queryByText(MOCK.filePng2mb.name)).not.toBeInTheDocument();
    });

    rerender(<UploadInput {...requiredProps} />);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitForSuccessfulUpload();
    expect(getDeleteButton()).toBeInTheDocument();

    xhrSpy.mockRestore();
  });

  it("should validate each file with the given validate function and show the given error message if fails when customValidation prop is given", async () => {
    const xhrSpy = mockXHRs();
    const errorMessage = "Seçilen dosya formatı hatalı. Uygun formatta dosya seçerek tekrar deneyiniz.";
    const customValidation = (file: File) => ({ isValid: file.type === "application/pdf", errorMessage });

    const { getInput, getFileItem, waitForSuccessfulUpload, actHoverToErrorIcon } = renderExt(
      <UploadInput {...requiredProps} customValidation={customValidation} maxFile={2} />,
    );

    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await waitForSuccessfulUpload();

    await simulateChooseFiles(getInput(), [MOCK.filePng2mb]);
    expect(getFileItem().lastChild?.lastChild).toHaveTextContent("error");
    await actHoverToErrorIcon();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();

    xhrSpy.mockRestore();
  });

  it("should display the file name when a single file is given in the value prop", () => {
    const { getFileItem } = renderExt(<UploadInput {...requiredProps} value={[serverFile]} />);
    expect(getFileItem()).toHaveTextContent(serverFile.name);
  });

  it("should display the uploaded file count when multiple files are given in the value prop", () => {
    const { getFileItem } = renderExt(<UploadInput {...requiredProps} value={[serverFile, serverFile2]} />);
    expect(getFileItem()).toHaveTextContent(t("upload.filesUploaded", { count: 2 }));
  });

  it("should disable the browse button when a value file is present", () => {
    const { getBrowseButton } = renderExt(<UploadInput {...requiredProps} value={[serverFile]} />);
    expect(getBrowseButton()).toBeDisabled();
  });

  it("should send a delete request and clear the component when the delete button is clicked for a value file", async () => {
    const xhrSpy = mockXHRs(200);
    const { getDeleteButton, getBrowseButton } = renderExt(<UploadInput {...requiredProps} value={[serverFile]} />);
    await userEvent.click(getDeleteButton());
    await waitFor(() => {
      expect(getDeleteButton()).not.toBeInTheDocument();
      expect(getBrowseButton()).not.toBeDisabled();
    });
    xhrSpy.mockRestore();
  });

  it("should show a delete error and keep the file when deleting a value file from the server fails", async () => {
    const xhrSpy = mockXHRs(500);
    const { getDeleteButton, getErrorIcon } = renderExt(<UploadInput {...requiredProps} value={[serverFile]} />);
    await userEvent.click(getDeleteButton());
    await waitFor(() => {
      expect(getDeleteButton()).toBeInTheDocument();
      expect(getErrorIcon()).toBeInTheDocument();
    });
    xhrSpy.mockRestore();
  });

  it("should keep the download button visible when delete fails for a file with onDownloadClick", async () => {
    const xhrSpy = mockXHRs(500);
    const { getDownloadButton, getDeleteButton } = renderExt(
      <UploadInput {...requiredProps} value={[{ ...serverFile, onDownloadClick: jest.fn() }]} />,
    );
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(getDownloadButton()).toBeInTheDocument());
    xhrSpy.mockRestore();
  });

  it("should send a single delete request for all value files when the delete button is clicked", async () => {
    const xhrSpy = mockXHRs(200);
    const { getDeleteButton } = renderExt(<UploadInput {...requiredProps} value={[serverFile, serverFile2]} maxFile={2} />);
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(getDeleteButton()).not.toBeInTheDocument());
    xhrSpy.mockRestore();
  });

  it("should reflect value prop changes after mount", () => {
    const { rerender, getFileItem } = renderExt(<UploadInput {...requiredProps} value={[serverFile]} />);
    expect(getFileItem()).toHaveTextContent(serverFile.name);

    rerender(<UploadInput {...requiredProps} value={[serverFile2]} />);
    expect(getFileItem()).toHaveTextContent(serverFile2.name);
    expect(getFileItem()).not.toHaveTextContent(serverFile.name);
  });

  it("should render the download button when onDownloadClick is provided in value", () => {
    const { unmount, getDownloadButton } = renderExt(<UploadInput {...requiredProps} value={[serverFile]} />);
    expect(getDownloadButton()).not.toBeInTheDocument();
    unmount();
    renderExt(<UploadInput {...requiredProps} value={[{ ...serverFile, onDownloadClick: jest.fn() }]} />);
    expect(getDownloadButton()).toBeInTheDocument();
  });

  it("should call onDownloadClick when the download button is clicked", async () => {
    const onDownloadClick = jest.fn();
    const { getDownloadButton } = renderExt(<UploadInput {...requiredProps} value={[{ ...serverFile, onDownloadClick }]} />);
    await userEvent.click(getDownloadButton());
    expect(onDownloadClick).toHaveBeenCalledTimes(1);
  });

  it("should call onDownloadClick for all files when the download button is clicked with multiple value files", async () => {
    const onDownloadClick1 = jest.fn();
    const onDownloadClick2 = jest.fn();
    const { getDownloadButton } = renderExt(
      <UploadInput
        {...requiredProps}
        maxFile={2}
        value={[
          { ...serverFile, onDownloadClick: onDownloadClick1 },
          { ...serverFile2, onDownloadClick: onDownloadClick2 },
        ]}
      />,
    );
    await userEvent.click(getDownloadButton());
    expect(onDownloadClick1).toHaveBeenCalledTimes(1);
    expect(onDownloadClick2).toHaveBeenCalledTimes(1);
  });

  it("should show only the download and action buttons when readOnly, and no buttons when disabled", async () => {
    const onClick = jest.fn();
    const onDownloadClick = jest.fn();
    const fileAction = { icon: "visibility", onClick } as const;
    const value = [{ ...serverFile, onDownloadClick }];
    const { getDownloadButton, getDeleteButton, rerender } = renderExt(
      <UploadInput {...requiredProps} value={value} fileAction={fileAction} readOnly />,
    );
    expect(getDownloadButton()).toBeInTheDocument();
    expect(getDeleteButton()).not.toBeInTheDocument();
    await userEvent.click(screen.getByText("visibility"));
    await userEvent.click(getDownloadButton());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDownloadClick).toHaveBeenCalledTimes(1);
    onClick.mockClear();
    onDownloadClick.mockClear();

    rerender(<UploadInput {...requiredProps} value={value} fileAction={fileAction} disabled />);
    expect(getDownloadButton()).not.toBeInTheDocument();
    expect(getDeleteButton()).not.toBeInTheDocument();
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();
  });

  it("should disable but not hide the action and download buttons while the delete request is in flight", async () => {
    const xhrSpy = mockXHRs(200);
    const onClick = jest.fn();
    const onDownloadClick = jest.fn();
    const { getDeleteButton, getDownloadButton } = renderExt(
      <UploadInput {...requiredProps} fileAction={{ icon: "visibility", onClick }} value={[{ ...serverFile, onDownloadClick }]} />,
    );
    fireEvent.click(getDeleteButton());
    expect(screen.getByText("visibility").parentElement).toBeDisabled();
    expect(getDownloadButton().parentElement).toBeDisabled();
    fireEvent.click(screen.getByText("visibility"));
    fireEvent.click(getDownloadButton());
    expect(onClick).not.toHaveBeenCalled();
    expect(onDownloadClick).not.toHaveBeenCalled();
    await waitFor(() => expect(getDeleteButton()).not.toBeInTheDocument());
    xhrSpy.mockRestore();
  });

  it("should not show download button after value file is deleted", async () => {
    const xhrSpy = mockXHRs(200);
    const { getDownloadButton, getDeleteButton } = renderExt(
      <UploadInput {...requiredProps} value={[{ ...serverFile, onDownloadClick: jest.fn() }]} />,
    );
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(getDownloadButton()).not.toBeInTheDocument());
    xhrSpy.mockRestore();
  });

  it("should render the action button only when fileAction is given", () => {
    const { unmount } = renderExt(<UploadInput {...requiredProps} value={[serverFile]} />);
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();
    unmount();

    renderExt(<UploadInput {...requiredProps} value={[serverFile]} fileAction={{ icon: "visibility", onClick: jest.fn() }} />);
    expect(screen.queryByText("visibility")).toBeInTheDocument();
  });

  it("should call fileAction.onClick once for every file when the action button is clicked with multiple value files", async () => {
    const onClick = jest.fn();
    renderExt(
      <UploadInput {...requiredProps} maxFile={2} fileAction={{ icon: "visibility", onClick }} value={[serverFile, serverFile2]} />,
    );
    expect(screen.getAllByText("visibility")).toHaveLength(1);
    await userEvent.click(screen.getByText("visibility"));
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(onClick).toHaveBeenNthCalledWith(1, expect.objectContaining({ id: serverFile.id }));
    expect(onClick).toHaveBeenNthCalledWith(2, expect.objectContaining({ id: serverFile2.id }));
  });

  it("should call fileAction.onClick with the file without internal props", async () => {
    const onClick = jest.fn<void, [FileValue]>();
    renderExt(
      <UploadInput
        {...requiredProps}
        fileAction={{ icon: "visibility", onClick }}
        value={[{ ...serverFile, onDownloadClick: jest.fn() }]}
      />,
    );
    await userEvent.click(screen.getByText("visibility"));
    const file = onClick.mock.calls[0][0];
    expect(file).toEqual(
      expect.objectContaining({ id: serverFile.id, file: { name: serverFile.name, type: serverFile.type, size: serverFile.size } }),
    );
    expect(file).not.toHaveProperty("download");
    expect(file).not.toHaveProperty("addedByValue");
  });

  it("should render the action button for a newly added file only after it is uploaded", async () => {
    const xhrSpy = mockXHRs();
    const onClick = jest.fn<void, [FileValue]>();
    const { getInput, getUploadButton, waitForSuccessfulUpload } = renderExt(
      <UploadInput {...requiredProps} autoUpload={false} fileAction={{ icon: "visibility", onClick }} />,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(screen.queryByText("visibility")).not.toBeInTheDocument();

    await userEvent.click(getUploadButton());
    await waitForSuccessfulUpload();
    await userEvent.click(screen.getByText("visibility"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0].file.name).toBe(MOCK.filePdf1kb.name);
    xhrSpy.mockRestore();
  });

  it("should keep the action button visible when delete fails", async () => {
    const xhrSpy = mockXHRs(500);
    const { getDeleteButton, getErrorIcon } = renderExt(
      <UploadInput {...requiredProps} value={[serverFile]} fileAction={{ icon: "visibility", onClick: jest.fn() }} />,
    );
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(getErrorIcon()).toBeInTheDocument());
    expect(screen.queryByText("visibility")).toBeInTheDocument();
    xhrSpy.mockRestore();
  });

  it("should not show the action button after value file is deleted", async () => {
    const xhrSpy = mockXHRs(200);
    const { getDeleteButton } = renderExt(
      <UploadInput {...requiredProps} value={[serverFile]} fileAction={{ icon: "visibility", onClick: jest.fn() }} />,
    );
    await userEvent.click(getDeleteButton());
    await waitFor(() => expect(screen.queryByText("visibility")).not.toBeInTheDocument());
    xhrSpy.mockRestore();
  });

  it("should not render the download, delete and status icon area when there is no file and no error or success prop", () => {
    renderExt(<UploadInput {...requiredProps} />);
    expect(screen.queryByTestId("labelSuffix")).not.toBeInTheDocument();
  });

  it("should fire onUpload with the uploaded files and parsed server response when upload succeeds", async () => {
    const xhrSpy = mockXHRWithResponse(200, JSON.stringify({ status: "success", message: "ok" }));
    const handleUpload = jest.fn<void, [FileType[], unknown]>();
    const { getInput } = renderExt(<UploadInput {...requiredProps} onUpload={handleUpload} />);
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
    const { getInput, getErrorIcon } = renderExt(<UploadInput {...requiredProps} onUpload={handleUpload} />);
    await simulateChooseFiles(getInput(), [MOCK.fileJpeg1kb]);

    await waitFor(() => expect(getErrorIcon()).toBeInTheDocument());
    expect(handleUpload).not.toHaveBeenCalled();
    xhrSpy.mockRestore();
  });

  it("should color the actions while the field is hovered: delete danger, the others primary", async () => {
    const value = [{ ...serverFile, onDownloadClick: jest.fn() }];
    const { getDeleteButton, getDownloadButton } = renderExt(
      <UploadInput {...requiredProps} value={value} fileAction={{ icon: "visibility", onClick: jest.fn() }} />,
    );
    const deleteButton = () => getDeleteButton().closest("button");
    const downloadButton = () => getDownloadButton().closest("button");
    const actionButton = () => screen.getByText("visibility").closest("button");
    expect(deleteButton()).toHaveClass("neutral");
    expect(downloadButton()).toHaveClass("neutral");
    expect(actionButton()).toHaveClass("neutral");
    await userEvent.hover(screen.getByText("server-doc.pdf"));
    expect(deleteButton()).toHaveClass("danger");
    expect(downloadButton()).toHaveClass("primary");
    expect(actionButton()).toHaveClass("primary");
    await userEvent.unhover(screen.getByText("server-doc.pdf"));
    expect(deleteButton()).toHaveClass("neutral");
  });

  it("should keep the selected file on the client with no request and no upload button when native is true", async () => {
    const xhrSpy = mockXHRs();
    const handleChange = jest.fn();
    const { getInput, getUploadButton, getFileItem } = renderExt(<UploadInput native onChange={handleChange} />);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);

    expect(getFileItem()).toHaveTextContent(MOCK.filePdf1kb.name);
    expect(screen.queryByTestId("progressBar")).not.toBeInTheDocument();
    expect(getUploadButton()).not.toBeInTheDocument();
    expect(xhrSpy).not.toHaveBeenCalled();
    expect(handleChange).toHaveBeenLastCalledWith([expect.objectContaining({ file: MOCK.filePdf1kb, status: STATUS.IDLE })]);
    xhrSpy.mockRestore();
  });

  it("should not upload when native is true even if autoUpload is true", async () => {
    const xhrSpy = mockXHRs();
    const { getInput } = renderExt(<UploadInput native autoUpload />);
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    expect(xhrSpy).not.toHaveBeenCalled();
    xhrSpy.mockRestore();
  });

  it("should remove a value file without a delete request when native is true", async () => {
    const xhrSpy = mockXHRs();
    const handleChange = jest.fn();
    const { getDeleteButton, getBrowseButton } = renderExt(<UploadInput native value={[serverFile]} onChange={handleChange} />);
    await userEvent.click(getDeleteButton());

    expect(getDeleteButton()).not.toBeInTheDocument();
    expect(getBrowseButton()).not.toBeDisabled();
    expect(handleChange).toHaveBeenLastCalledWith([]);
    expect(xhrSpy).not.toHaveBeenCalled();
    xhrSpy.mockRestore();
  });

  it("should submit the form with the selected file when native is true", async () => {
    const handleSubmit = jest.fn();
    const { getInput } = renderExt(
      <Form onSubmit={handleSubmit}>
        <FormField name="file">
          <UploadInput native />
        </FormField>
      </Form>,
    );
    await simulateChooseFiles(getInput(), [MOCK.filePdf1kb]);
    await userEvent.click(screen.getByText(t("g.submit")));

    expect(handleSubmit).toHaveBeenCalledWith(
      {
        isValid: true,
        values: { file: [expect.objectContaining({ file: MOCK.filePdf1kb, status: STATUS.IDLE })] },
      },
      expect.anything(),
    );
  });
});
