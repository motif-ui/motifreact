import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ReactNode } from "react";
import MotifProvider from "../../motif/context/MotifProvider.tsx";
import InputFile from "@/components/InputFile/index.ts";
import Form, { Validations } from "@/components/Form";
import { InputSize } from "../Form/types.ts";
import { simulateChooseFiles } from "@/components/Upload/testHelper.ts";
import { MESSAGE } from "@/components/Upload/constants.ts";
import { runSnapshotDefaultsAndStandardPropsTest, t } from "../../../utils/testUtils.tsx";
import { formatBytes } from "../../../utils/utils.ts";
import { StandardPropsWithRef } from "../../types.ts";

const createFile = (name: string, type: string, size = 1024) => {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

const PDF = createFile("report.pdf", "application/pdf");
const PNG = createFile("photo.png", "image/png");
const GIF = createFile("animation.gif", "image/gif");
const MAX_SIZE = 2048;
const BIG_PDF = createFile("big.pdf", "application/pdf", MAX_SIZE + 1);
const maxSizeMessage = (file: File) =>
  t(MESSAGE.MAX_SIZE_ERROR, { maxSize: formatBytes(MAX_SIZE), fileName: file.name, fileSize: formatBytes(file.size) });

class MockDataTransfer {
  files: File[] = [];
  items = { add: (file: File) => this.files.push(file) };
}
const mockDataTransfer = () => Object.defineProperty(globalThis, "DataTransfer", { value: MockDataTransfer, configurable: true });

describe("InputFile", () => {
  afterEach(() => Reflect.deleteProperty(globalThis, "DataTransfer"));

  const renderExt = (ui: ReactNode) => {
    const result = render(ui);
    const getRoot = () => result.getByTestId("inputFile");
    const getInput = () => result.container.querySelector("input[type=file]") as HTMLInputElement;
    const getBrowseButton = () => screen.queryByText(t("g.browse"))?.closest("button") as HTMLButtonElement;
    const getDeleteButton = () => screen.queryByText("delete")?.closest("button") ?? null;
    return { ...result, getRoot, getInput, getBrowseButton, getDeleteButton };
  };

  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) => render(<InputFile {...props} />), {
    assertDefaults: ({ container }) => {
      // size: md
      expect(container.firstElementChild).toHaveClass("md");
      // multiple: false
      expect(container.querySelector("input")?.multiple).toBe(false);
    },
  });

  it("should pass name, accept and multiple to the native file input", () => {
    const { getInput } = renderExt(<InputFile name="files" accept={["application/pdf", "image/png"]} multiple />);
    expect(getInput()).toHaveAttribute("name", "files");
    expect(getInput()).toHaveAttribute("accept", "application/pdf,image/png");
    expect(getInput().multiple).toBe(true);
  });

  it("should be rendered with the given size in size prop", () => {
    const sizes: InputSize[] = ["xs", "sm", "md", "lg"];
    sizes.forEach(size => {
      const { getRoot } = renderExt(<InputFile size={size} />);
      expect(getRoot()).toHaveClass(size);
      cleanup();
    });
  });

  it("should call onChange with the single selected file when multiple is not set", async () => {
    const onChange = jest.fn();
    const { getInput, getRoot } = renderExt(<InputFile onChange={onChange} />);

    await simulateChooseFiles(getInput(), [PDF]);
    expect(onChange).toHaveBeenLastCalledWith(PDF);
    expect(getRoot()).toHaveTextContent(PDF.name);
  });

  it("should call onChange with the selected files when multiple and replace them on a new selection", async () => {
    const onChange = jest.fn();
    const { getInput, getRoot } = renderExt(<InputFile multiple onChange={onChange} />);

    await simulateChooseFiles(getInput(), [PDF]);
    expect(onChange).toHaveBeenLastCalledWith([PDF]);
    expect(getRoot()).toHaveTextContent(PDF.name);

    await simulateChooseFiles(getInput(), [PNG, GIF]);
    expect(onChange).toHaveBeenLastCalledWith([PNG, GIF]);
    expect(getRoot()).toHaveTextContent(t("upload.filesSelected", { count: 2 }));
  });

  it("should call onChange with undefined for a single file of a wrong mime type and report it to onError", async () => {
    const onChange = jest.fn();
    const onError = jest.fn();
    const { getInput, getRoot } = renderExt(<InputFile accept={["application/pdf"]} onChange={onChange} onError={onError} />);

    await simulateChooseFiles(getInput(), [GIF]);

    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(onError).toHaveBeenLastCalledWith([t(MESSAGE.MIME_TYPE, { acceptType: "application/pdf", fileType: GIF.type })]);
    expect(getRoot()).toHaveClass("error");
  });

  it("should leave the files of a wrong mime type out of onChange when multiple", async () => {
    const onChange = jest.fn();
    const onError = jest.fn();
    const { getInput } = renderExt(<InputFile accept={["application/pdf", "image/png"]} multiple onChange={onChange} onError={onError} />);

    await simulateChooseFiles(getInput(), [GIF, PDF, PNG]);

    expect(onChange).toHaveBeenLastCalledWith([PDF, PNG]);
    expect(onError).toHaveBeenLastCalledWith([t(MESSAGE.MIME_TYPE, { acceptType: "application/pdf,image/png", fileType: GIF.type })]);
  });

  it("should use the mimeTypeMessage of the messages prop", async () => {
    const onError = jest.fn();
    const { getInput } = renderExt(<InputFile accept={["application/pdf"]} messages={{ mimeTypeMessage: "Only PDF" }} onError={onError} />);

    await simulateChooseFiles(getInput(), [PNG]);
    expect(onError).toHaveBeenLastCalledWith(["Only PDF"]);
  });

  it("should leave a file bigger than maxSize out of onChange and report it to onError", async () => {
    const onChange = jest.fn();
    const onError = jest.fn();
    const { getInput, getRoot } = renderExt(<InputFile maxSize={MAX_SIZE} onChange={onChange} onError={onError} />);

    await simulateChooseFiles(getInput(), [BIG_PDF]);

    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(onError).toHaveBeenLastCalledWith([maxSizeMessage(BIG_PDF)]);
    expect(getRoot()).toHaveClass("error");
  });

  it("should use the maxSizeMessage of the messages prop", async () => {
    const onError = jest.fn();
    const { getInput } = renderExt(<InputFile maxSize={MAX_SIZE} messages={{ maxSizeMessage: "Too big" }} onError={onError} />);

    await simulateChooseFiles(getInput(), [BIG_PDF]);
    expect(onError).toHaveBeenLastCalledWith(["Too big"]);
  });

  it("should use the text of the active locale when a message is given per locale", async () => {
    const onError = jest.fn();
    const maxSizeMessage = { tr: "En fazla {{maxSize}}", en: "At most {{maxSize}}" };
    const { getInput } = renderExt(
      <MotifProvider locale="tr">
        <InputFile maxSize={MAX_SIZE} messages={{ maxSizeMessage }} onError={onError} />
      </MotifProvider>,
    );

    await simulateChooseFiles(getInput(), [BIG_PDF]);
    expect(onError).toHaveBeenLastCalledWith([`En fazla ${formatBytes(MAX_SIZE)}`]);
  });

  it("should fill the placeholders of a custom message", async () => {
    const onError = jest.fn();
    const { getInput } = renderExt(
      <InputFile
        maxSize={MAX_SIZE}
        messages={{ maxSizeMessage: "{{fileName}} is {{fileSize}}, the limit is {{maxSize}}" }}
        onError={onError}
      />,
    );

    await simulateChooseFiles(getInput(), [BIG_PDF]);
    expect(onError).toHaveBeenLastCalledWith([`${BIG_PDF.name} is ${formatBytes(BIG_PDF.size)}, the limit is ${formatBytes(MAX_SIZE)}`]);
  });

  it("should take maxSize from the component defaults of MotifProvider", async () => {
    const onError = jest.fn();
    const { getInput } = renderExt(
      <MotifProvider componentDefaults={{ InputFile: { maxSize: MAX_SIZE } }}>
        <InputFile onError={onError} />
      </MotifProvider>,
    );

    await simulateChooseFiles(getInput(), [BIG_PDF]);
    expect(onError).toHaveBeenLastCalledWith([maxSizeMessage(BIG_PDF)]);
  });

  it("should leave the files after maxFile out of onChange when multiple, counting only the valid ones", async () => {
    const onChange = jest.fn();
    const onError = jest.fn();
    const { getInput } = renderExt(
      <InputFile accept={["application/pdf", "image/png"]} multiple maxFile={2} onChange={onChange} onError={onError} />,
    );

    await simulateChooseFiles(getInput(), [GIF, PDF, PNG]);
    expect(onChange).toHaveBeenLastCalledWith([PDF, PNG]);

    await simulateChooseFiles(getInput(), [PDF, PNG, PDF]);
    expect(onChange).toHaveBeenLastCalledWith([PDF, PNG]);
    expect(onError).toHaveBeenLastCalledWith([t(MESSAGE.MAX_FILE, { maxFile: 2, count: 2 })]);
  });

  it("should use the maxFileMessage of the messages prop", async () => {
    const onError = jest.fn();
    const { getInput } = renderExt(<InputFile multiple maxFile={1} messages={{ maxFileMessage: "One file only" }} onError={onError} />);

    await simulateChooseFiles(getInput(), [PDF, PNG]);
    expect(onError).toHaveBeenLastCalledWith(["One file only"]);
  });

  it("should not turn on multiple with maxFile alone", async () => {
    const onChange = jest.fn();
    const { getInput } = renderExt(<InputFile maxFile={3} onChange={onChange} />);

    expect(getInput().multiple).toBe(false);
    await simulateChooseFiles(getInput(), [PDF]);
    expect(onChange).toHaveBeenLastCalledWith(PDF);
  });

  it("should clear the selection with the delete button", async () => {
    const onChange = jest.fn();
    const { getInput, getDeleteButton, getRoot } = renderExt(<InputFile onChange={onChange} />);

    expect(getDeleteButton()).not.toBeInTheDocument();
    await simulateChooseFiles(getInput(), [PDF]);
    await userEvent.click(getDeleteButton()!);

    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(getRoot()).toHaveTextContent(t("upload.selectFile"));
  });

  it("should not take files when disabled", async () => {
    const onChange = jest.fn();
    const { getInput, getRoot, getBrowseButton } = renderExt(<InputFile disabled onChange={onChange} />);

    expect(getRoot()).toHaveClass("disabled");
    expect(getInput()).toBeDisabled();
    expect(getBrowseButton()).toBeDisabled();
    await simulateChooseFiles(getInput(), [PDF]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("should be disabled when its Form.Field or Form.FieldGroup is readOnly", async () => {
    const onChange = jest.fn();
    const { getInput, getRoot, getBrowseButton, unmount } = renderExt(
      <Form>
        <Form.Field name="attachment" readOnly>
          <InputFile name="attachment" onChange={onChange} />
        </Form.Field>
      </Form>,
    );

    expect(getRoot()).toHaveClass("disabled");
    expect(getInput()).toBeDisabled();
    expect(getBrowseButton()).toBeDisabled();
    await simulateChooseFiles(getInput(), [PDF]);
    expect(onChange).not.toHaveBeenCalled();
    unmount();

    renderExt(
      <Form>
        <Form.FieldGroup name="group" readOnly>
          <InputFile name="attachment" />
        </Form.FieldGroup>
      </Form>,
    );
    expect(screen.getByTestId("inputFile")).toHaveClass("disabled");
  });

  it("should show the placeholder prop while no file is selected", async () => {
    const { getInput, getRoot } = renderExt(<InputFile placeholder="Choose a report" />);

    expect(getRoot()).toHaveTextContent("Choose a report");
    await simulateChooseFiles(getInput(), [PDF]);
    expect(getRoot()).not.toHaveTextContent("Choose a report");
    expect(getRoot()).toHaveTextContent(PDF.name);
  });

  it("should render the error and success props", () => {
    const { getRoot, rerender } = renderExt(<InputFile error />);
    expect(getRoot()).toHaveClass("error");
    rerender(<InputFile success />);
    expect(getRoot()).toHaveClass("success");
  });

  it("should give the files to the form and block submit while the selection has errors", async () => {
    const onSubmit = jest.fn();
    render(
      <Form onSubmit={onSubmit}>
        <Form.Field name="attachment" validations={[Validations.Required]}>
          <InputFile name="attachment" accept={["application/pdf"]} />
        </Form.Field>
      </Form>,
    );
    const input = screen.getByTestId("inputFile").querySelector("input") as HTMLInputElement;
    const submit = () => userEvent.click(screen.getByText(t("g.submit")));

    await submit();
    expect(onSubmit).toHaveBeenLastCalledWith(expect.objectContaining({ isValid: false }), expect.anything());

    await simulateChooseFiles(input, [GIF]);
    await submit();
    expect(onSubmit).toHaveBeenLastCalledWith(expect.objectContaining({ isValid: false }), expect.anything());

    await simulateChooseFiles(input, [PDF]);
    await submit();
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith({ isValid: true, values: { attachment: PDF } }, expect.anything()));
  });

  it("should block form submit without Required while a mixed selection has an invalid file, until it is picked again", async () => {
    const onSubmit = jest.fn();
    render(
      <Form onSubmit={onSubmit}>
        <Form.Field name="attachment">
          <InputFile name="attachment" multiple accept={["application/pdf", "image/png"]} />
        </Form.Field>
      </Form>,
    );
    const input = screen.getByTestId("inputFile").querySelector("input") as HTMLInputElement;
    const submit = () => userEvent.click(screen.getByText(t("g.submit")));

    await simulateChooseFiles(input, [PDF, GIF, PNG]);
    await submit();
    expect(onSubmit).toHaveBeenLastCalledWith(expect.objectContaining({ isValid: false }), expect.anything());

    await simulateChooseFiles(input, [PDF, PNG]);
    await submit();
    await waitFor(() =>
      expect(onSubmit).toHaveBeenLastCalledWith({ isValid: true, values: { attachment: [PDF, PNG] } }, expect.anything()),
    );
  });

  it("should let the form submit after an invalid single file is deleted", async () => {
    const onSubmit = jest.fn();
    render(
      <Form onSubmit={onSubmit}>
        <Form.Field name="attachment">
          <InputFile name="attachment" accept={["application/pdf"]} />
        </Form.Field>
      </Form>,
    );
    const input = screen.getByTestId("inputFile").querySelector("input") as HTMLInputElement;
    const submit = () => userEvent.click(screen.getByText(t("g.submit")));

    await simulateChooseFiles(input, [GIF]);
    await submit();
    expect(onSubmit).toHaveBeenLastCalledWith(expect.objectContaining({ isValid: false }), expect.anything());
    expect(screen.getByText(t("form.fieldError"))).toBeInTheDocument();

    await userEvent.click(screen.getByText("delete").closest("button")!);
    expect(screen.queryByText(t("form.fieldError"))).not.toBeInTheDocument();
    await submit();
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith({ isValid: true, values: {} }, expect.anything()));
  });

  it("should show the Required error instead of the file error when an invalid single file is deleted with validateOnChange", async () => {
    render(
      <Form validateOnChange>
        <Form.Field name="attachment" validations={[Validations.Required]}>
          <InputFile name="attachment" accept={["application/pdf"]} />
        </Form.Field>
      </Form>,
    );
    const input = screen.getByTestId("inputFile").querySelector("input") as HTMLInputElement;

    await simulateChooseFiles(input, [GIF]);
    expect(screen.getByText(t("form.fieldError"))).toBeInTheDocument();

    await userEvent.click(screen.getByText("delete").closest("button")!);
    expect(screen.queryByText(t("form.fieldError"))).not.toBeInTheDocument();
    expect(screen.getByText(t(Validations.Required.errorMessage))).toBeInTheDocument();
  });

  it("should leave nothing in the native input when only invalid files are picked (DataTransfer)", async () => {
    mockDataTransfer();
    const { getInput } = renderExt(<InputFile accept={["application/pdf"]} />);

    await simulateChooseFiles(getInput(), [GIF]);

    expect(Array.from(getInput().files!)).toEqual([]);
  });

  it("should leave only the valid files of a mixed selection in the native input (DataTransfer)", async () => {
    mockDataTransfer();
    const { getInput } = renderExt(<InputFile accept={["application/pdf", "image/png"]} multiple />);

    await simulateChooseFiles(getInput(), [PDF]);
    await simulateChooseFiles(getInput(), [GIF, PDF]);

    expect(Array.from(getInput().files!)).toEqual([PDF]);
  });

  it("should empty the native input when the selection is deleted (DataTransfer)", async () => {
    mockDataTransfer();
    const { getInput, getDeleteButton } = renderExt(<InputFile accept={["application/pdf"]} />);

    await simulateChooseFiles(getInput(), [GIF]);
    await userEvent.click(getDeleteButton()!);

    expect(Array.from(getInput().files!)).toEqual([]);
  });

  it("should clear the native input without DataTransfer when the selection has an invalid file", async () => {
    const { getInput } = renderExt(<InputFile accept={["application/pdf"]} multiple />);
    const setValue = jest.spyOn(getInput(), "value", "set");

    await simulateChooseFiles(getInput(), [PDF]);
    expect(setValue).not.toHaveBeenCalled();

    await simulateChooseFiles(getInput(), [PDF, GIF]);
    expect(setValue).toHaveBeenLastCalledWith("");
  });

  it("should keep the browse button the only tab stop", () => {
    const { getBrowseButton } = renderExt(<InputFile />);
    expect(getBrowseButton()).not.toHaveAttribute("tabIndex");
    expect(screen.getByText(t("upload.selectFile"))).toHaveAttribute("tabIndex", "-1");
  });

  it("should render the delete button as danger while the field is hovered", async () => {
    const { getInput, getDeleteButton } = renderExt(<InputFile />);
    await simulateChooseFiles(getInput(), [PDF]);
    expect(getDeleteButton()).toHaveClass("neutral");
    await userEvent.hover(screen.getByText(PDF.name));
    expect(getDeleteButton()).toHaveClass("danger");
    await userEvent.unhover(screen.getByText(PDF.name));
    expect(getDeleteButton()).toHaveClass("neutral");
  });

  it("should render the placeholder as disabled when disabled", () => {
    renderExt(<InputFile disabled />);
    const label = screen.getByText(t("upload.selectFile"));
    expect(label).toHaveClass("placeholder");
    expect(label).toBeDisabled();
  });

  it("should round the field with the pill prop", () => {
    const { getRoot } = renderExt(<InputFile pill />);
    expect(getRoot()).toHaveClass("pill");
  });
});
