import { act, fireEvent, render, screen } from "@testing-library/react";
import InputDate from "@/components/InputDate";
import { userEvent } from "@testing-library/user-event";
import { formatDate } from "@/components/InputDate/helper";
import { defaultDateFormat } from "@/components/Motif/Pickers/types";
import { InputSize } from "../../Form/types";
import { createRef, ReactNode } from "react";
import { t, runIconPropTest, runSnapshotDefaultsAndStandardPropsTest } from "../../../../utils/testUtils";
import { StandardPropsWithRef } from "../../../../lib/types";
import { getDateLocale } from "src/i18n/helper.ts";

describe("InputDate", () => {
  afterEach(() => jest.restoreAllMocks());

  const testDate = new Date(2025, 1, 15);
  const formatDateWithDefaultFormatAndTR = (mockStartDate: Date) => formatDate(mockStartDate, defaultDateFormat, getDateLocale(t));

  const renderExt = (ui: ReactNode) => {
    const result = render(ui);

    const getPickerContainer = () => screen.queryByTestId("Picker");

    const getInput = () => result.container.querySelector("input") as HTMLInputElement;

    const getClearButton = () => screen.queryByText("cancel_outline") as HTMLButtonElement;

    return {
      ...result,
      getPickerContainer,
      getInput,
      getClearButton,
    };
  };

  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) => renderExt(<InputDate {...props} />), {
    assertDefaults: async ({ container, getInput, getPickerContainer }) => {
      // placeholder = DD/MM/YYYY (default)
      expect(getInput()).toHaveAttribute("placeholder", "DD/MM/YYYY");
      // size = md (default)
      expect(container.firstElementChild).toHaveClass("md");
      // icon = calendar_month (default)
      expect(screen.queryByText("calendar_month")).toBeInTheDocument();
      // placement = bottomLeft (default), the picker opens below the input aligned with its left edge
      jest
        .spyOn(container.firstElementChild!, "getBoundingClientRect")
        .mockReturnValue({ top: 100, bottom: 140, left: 50, right: 250, width: 200, height: 40, x: 50, y: 100, toJSON: () => {} });
      await userEvent.click(getInput());
      expect(getPickerContainer()).toHaveStyle({ top: "140px", left: "50px" });
      // pickerType = date (default), the picker opens on the day grid
      expect(screen.getByTestId("DatePickerDayContainer")).toBeInTheDocument();
    },
  });

  it("should reflect the day arrangement given in the firstDayOfWeek prop", async () => {
    const { getInput } = renderExt(<InputDate firstDayOfWeek={3} value={new Date(2025, 3, 10)} />);
    await userEvent.click(getInput());
    expect(document.body.getElementsByClassName("weekDays")[0].firstElementChild?.textContent).toBe("We");
  });

  it("should display the date as given format in format prop", () => {
    const { rerender } = render(
      <InputDate
        value={new Date(2025, 1, 2)}
        format={{
          order: ["year", "month", "day"],
          prefix: ["*", "*", "*"],
          delimiter: "-",
          dayFormat: "D",
          monthFormat: "MMM",
          yearFormat: "YY",
        }}
      />,
    );
    expect(screen.queryByDisplayValue("*25-*Feb-*2")).toBeInTheDocument();

    rerender(
      <InputDate
        value={new Date(2025, 1, 2)}
        format={{
          order: ["year", "month", "day"],
          prefix: ["*", "*", "*"],
          delimiter: "-",
          dayFormat: "D",
          monthFormat: "MMMM",
          yearFormat: "YY",
        }}
      />,
    );
    expect(screen.queryByDisplayValue("*25-*February-*2")).toBeInTheDocument();
  });

  it("should let typing value to date input when editable prop is set true", async () => {
    const { rerender, getInput } = renderExt(<InputDate />);

    const input = getInput();
    const value = "15/01/2025";

    await userEvent.type(input, value);
    expect(input).not.toHaveValue(value);

    rerender(<InputDate editable />);

    await userEvent.type(input, value);
    expect(input).toHaveValue(value);
  });

  it("should display the placeholder given in placeholder prop", () => {
    const placeholder = "YYYY/MM/DD";
    const { getInput } = renderExt(<InputDate placeholder={placeholder} />);

    expect(getInput()).toHaveAttribute("placeholder", placeholder);
  });

  it("should display the placeholder as given in format prop when placeholder prop is not given", () => {
    const { getInput } = renderExt(<InputDate format={{ order: ["year", "month", "day"] }} />);

    expect(getInput()).toHaveAttribute("placeholder", "YYYY/MM/DD");
  });

  it("should render in a pill shape when pill prop is true", () => {
    const { getByTestId } = render(<InputDate pill />);
    expect(getByTestId("inputItem")).toHaveClass("pill");
  });

  it("should display the date value given in value prop", () => {
    render(<InputDate value={testDate} />);
    expect(screen.queryByDisplayValue(formatDateWithDefaultFormatAndTR(testDate))).toBeInTheDocument();
  });

  it("should display the date value and close the datepicker when the date is selected from datepicker", async () => {
    const mockCurrentMonth = new Date(2024, 6, 1);
    const mockClickDate = new Date(2024, 6, 18);

    const { getByText, getInput, getPickerContainer } = renderExt(<InputDate value={mockCurrentMonth} />);

    await userEvent.click(getInput());
    await userEvent.click(getByText(mockClickDate.getDate().toString()));
    expect(getInput()).toHaveValue(formatDateWithDefaultFormatAndTR(mockClickDate));
    expect(getPickerContainer()).not.toBeInTheDocument();
  });

  it("should close the datepicker when clicked outside", async () => {
    const { getByText, getInput, getPickerContainer } = renderExt(<InputDate value={testDate} />);

    await userEvent.click(getInput());
    expect(getPickerContainer()).toBeInTheDocument();

    await userEvent.click(document.body);
    expect(getPickerContainer()).not.toBeInTheDocument();

    await userEvent.click(getInput());
    expect(getByText(testDate.getDate())).toHaveClass("selected");
    expect(getInput()).toHaveValue(formatDateWithDefaultFormatAndTR(testDate));
  });

  it("should close the datepicker when Escape is pressed", async () => {
    const { getInput, getPickerContainer } = renderExt(<InputDate value={testDate} />);

    await userEvent.click(getInput());
    expect(getPickerContainer()).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(getPickerContainer()).not.toBeInTheDocument();
  });

  it("should clear the invalid typed text when the datepicker is closed by clicking outside", async () => {
    const { getInput, getPickerContainer } = renderExt(<InputDate editable />);

    await userEvent.type(getInput(), "12/");
    expect(getPickerContainer()).toBeInTheDocument();

    await userEvent.click(document.body);
    expect(getPickerContainer()).not.toBeInTheDocument();
    expect(getInput()).toHaveValue("");
  });

  it("should display the same date in the picker as given in the value prop", async () => {
    const { getInput, getByText } = renderExt(<InputDate value={testDate} />);

    await userEvent.click(getInput());
    expect(getByText(testDate.getDate())).toHaveClass("selected");
  });

  it("should be rendered as disabled when disabled prop is true", async () => {
    const onChange = jest.fn();
    const { getByTestId, getInput } = renderExt(<InputDate disabled editable onChange={onChange} />);
    expect(getByTestId("inputItem")).toHaveClass("disabled");
    expect(getByTestId("inputItem").getElementsByTagName("input")[0]).toBeDisabled();

    await userEvent.click(getInput());
    expect(screen.queryByTestId("Picker")).not.toBeInTheDocument();

    await userEvent.type(getInput(), "12/12/2024");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByDisplayValue("12/12/2024")).not.toBeInTheDocument();
  });

  it("should close the open datepicker when it becomes disabled or read-only", () => {
    const props = ["disabled", "readOnly"] as const;

    props.forEach(prop => {
      const { getInput, getPickerContainer, rerender, unmount } = renderExt(<InputDate />);

      fireEvent.click(getInput());
      expect(getPickerContainer()).toBeInTheDocument();
      rerender(<InputDate {...{ [prop]: true }} />);
      expect(getPickerContainer()).not.toBeInTheDocument();
      unmount();
    });
  });

  it("should trigger the onChange event when a date is selected from datepicker", async () => {
    const onChange = jest.fn();
    const { getInput, getByText } = renderExt(<InputDate onChange={onChange} />);

    await userEvent.click(getInput());
    await userEvent.click(getByText(testDate.getDate().toString()));
    expect(onChange).toHaveBeenCalled();
  });

  it("should trigger the onChange event when selected date is changed", async () => {
    const onChange = jest.fn();
    const { getByText, getInput, getClearButton } = renderExt(<InputDate value={testDate} editable onChange={onChange} />);

    fireEvent.change(getInput(), { target: { value: "invalid_date" } });
    expect(onChange).toHaveBeenNthCalledWith(1, undefined);
    fireEvent.change(getInput(), { target: { value: formatDateWithDefaultFormatAndTR(testDate) } });
    expect(onChange).toHaveBeenNthCalledWith(2, testDate);

    await userEvent.click(getInput());
    await userEvent.click(getByText(testDate.getDate().toString()));
    expect(onChange).toHaveBeenCalledTimes(2);

    await userEvent.type(getInput(), "6");
    expect(onChange).toHaveBeenNthCalledWith(3, undefined);

    fireEvent.change(getInput(), { target: { value: formatDateWithDefaultFormatAndTR(testDate) } });
    expect(onChange).toHaveBeenNthCalledWith(4, testDate);

    await userEvent.click(getClearButton());
    expect(onChange).toHaveBeenNthCalledWith(5, undefined);

    await userEvent.type(getInput(), "66/");
    await userEvent.click(getClearButton());
    expect(onChange).toHaveBeenCalledTimes(5);
  });

  it("should be rendered as success variant when success prop is true", () => {
    const { getByTestId } = render(<InputDate success editable />);
    expect(getByTestId("inputItem")).toHaveClass("success");
  });

  it("should be rendered as error variant when error prop is true", () => {
    const { getByTestId } = render(<InputDate error editable />);
    expect(getByTestId("inputItem")).toHaveClass("error");
  });

  it("should be rendered with the size given in size prop", () => {
    const sizes: InputSize[] = ["xs", "sm", "md", "lg"];

    sizes.forEach(size => {
      const { getByTestId, unmount } = render(<InputDate size={size} />);
      expect(getByTestId("inputItem")).toHaveClass(size);
      unmount();
    });
  });

  it("should display the clear button when a valid date is selected", async () => {
    const { getByText, rerender, getClearButton, getInput } = renderExt(<InputDate value={testDate} />);
    expect(screen.queryByText("cancel_outline")).toBeInTheDocument();

    rerender(<InputDate />);

    await userEvent.click(getInput());
    await userEvent.click(getByText(testDate.getDate().toString()));
    expect(getClearButton()).toBeInTheDocument();
  });

  it("should display the clear button when any text is typed", async () => {
    const { getInput, getClearButton } = renderExt(<InputDate editable />);

    await userEvent.type(getInput(), "1");
    expect(getClearButton()).toBeInTheDocument();
  });

  it("should clear the input value and remove the clear button when the clear button is clicked", async () => {
    const { getInput, getClearButton } = renderExt(<InputDate value={testDate} />);
    await userEvent.click(getClearButton());

    expect(getInput()).toHaveValue("");
    expect(getClearButton()).not.toBeInTheDocument();
  });

  it("should open the datepicker when input is clicked", async () => {
    const { getInput, getPickerContainer } = renderExt(<InputDate />);

    expect(getPickerContainer()).not.toBeInTheDocument();
    await userEvent.click(getInput());
    expect(getPickerContainer()).toBeInTheDocument();
  });

  it("should open the datepicker when editable prop is set true and input is clicked", async () => {
    const { getInput, getPickerContainer } = renderExt(<InputDate editable />);

    expect(getPickerContainer()).not.toBeInTheDocument();
    await userEvent.click(getInput());
    expect(getPickerContainer()).toBeInTheDocument();
  });

  it("should display the date as selected when editable prop is set true and a date is typed in the open month in the picker", async () => {
    const mockCurrentMonth = new Date(2024, 6, 1);
    const mockToday = new Date(2024, 6, 18);

    const { getInput, getByText } = renderExt(<InputDate editable value={mockCurrentMonth} />);

    await userEvent.click(getInput());
    expect(getByText(mockToday.getDate())).not.toHaveClass("selected");

    fireEvent.change(getInput(), { target: { value: formatDateWithDefaultFormatAndTR(mockToday) } });
    expect(getByText(mockToday.getDate())).toHaveClass("selected");
  });

  it("should keep the datepicker open when the window is resized", async () => {
    const { getInput, getPickerContainer } = renderExt(<InputDate />);

    await userEvent.click(getInput());
    expect(getPickerContainer()).toBeInTheDocument();

    await act(() => window.dispatchEvent(new Event("resize")));
    expect(getPickerContainer()).toBeInTheDocument();
  });

  it("should focus inside the picker when picker is opened and then tab key is pressed", async () => {
    jest.spyOn(HTMLElement.prototype, "offsetParent", "get").mockReturnValue(document.body);
    const { getInput, getPickerContainer } = renderExt(
      <>
        <InputDate />
        <button />
      </>,
    );

    await userEvent.click(getInput());
    expect(getPickerContainer()).toBeInTheDocument();

    await userEvent.tab();
    expect(getPickerContainer()?.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.closest("[inert]")).toBeNull();
  });

  it("should render the main icon given in the icon prop", () => {
    runIconPropTest(icon => render(<InputDate icon={icon} />));
  });

  it("should not render any icon when icon prop is empty string or null", () => {
    const { container, rerender } = renderExt(<InputDate icon="" />);
    expect(container.querySelector(".icon")).not.toBeInTheDocument();

    rerender(<InputDate icon={null} />);
    expect(container.querySelector(".icon")).not.toBeInTheDocument();
  });

  it("should pass the picker rendered in the body to the ref given in the overlayRef prop", async () => {
    const overlayRef = createRef<HTMLDivElement>();
    const { getInput, getPickerContainer } = renderExt(<InputDate overlayRef={overlayRef} />);
    expect(overlayRef.current).toBeNull();

    await userEvent.click(getInput());
    expect(overlayRef.current).toContainElement(getPickerContainer());
    expect(overlayRef.current?.parentElement).toBe(document.body);
  });

  it("should display the month-year value given in value prop with the month and year parts of the format when pickerType is month-year", () => {
    const { getInput } = renderExt(<InputDate pickerType="month-year" value={{ month: 1, year: 2025 }} />);
    expect(getInput()).toHaveValue("02/2025");
    expect(getInput()).toHaveAttribute("placeholder", "MM/YYYY");
  });

  it("should keep only the parts the pickerType allows, with their prefixes, from the format prop", () => {
    const format = {
      order: ["day", "month", "year"] as ("day" | "month" | "year")[],
      prefix: ["*", "-", "#"],
      monthFormat: "MMM" as const,
    };
    const { getInput, rerender } = renderExt(<InputDate pickerType="year" value={2025} format={format} />);
    expect(getInput()).toHaveValue("#2025");
    expect(getInput()).toHaveAttribute("placeholder", "YYYY");

    rerender(<InputDate pickerType="month" value={1} format={format} />);
    expect(getInput()).toHaveValue(`-${getDateLocale(t).monthsShort[1]}`);
  });

  it("should use the default order of the pickerType when the format prop misses a part the pickerType needs", () => {
    const { getInput } = renderExt(
      <InputDate pickerType="month-year" value={{ month: 1, year: 2025 }} format={{ order: ["day", "year"], prefix: ["*", "#"] }} />,
    );
    expect(getInput()).toHaveValue("02/2025");
  });

  it("should trigger the onChange event with the picker type's value when a valid value is typed", () => {
    const onChange = jest.fn();
    const { getInput, rerender } = renderExt(<InputDate pickerType="month-year" editable onChange={onChange} />);

    fireEvent.change(getInput(), { target: { value: "03/2026" } });
    expect(onChange).toHaveBeenNthCalledWith(1, { month: 2, year: 2026 });
    fireEvent.change(getInput(), { target: { value: "13/2026" } });
    expect(onChange).toHaveBeenNthCalledWith(2, undefined);

    rerender(<InputDate pickerType="year" editable onChange={onChange} />);
    fireEvent.change(getInput(), { target: { value: "2030" } });
    expect(onChange).toHaveBeenNthCalledWith(3, 2030);

    rerender(<InputDate pickerType="month" editable onChange={onChange} />);
    fireEvent.change(getInput(), { target: { value: getDateLocale(t).months[6] } });
    expect(onChange).toHaveBeenNthCalledWith(4, 6);
  });

  it("should trigger the onChange event and close the picker when a month is selected and pickerType is month-year", async () => {
    const onChange = jest.fn();
    const { getInput, getPickerContainer } = renderExt(
      <InputDate pickerType="month-year" value={{ month: 1, year: 2025 }} onChange={onChange} />,
    );

    await userEvent.click(getInput());
    await userEvent.click(screen.getByText(getDateLocale(t).monthsShort[2]));
    expect(onChange).toHaveBeenCalledWith({ month: 2, year: 2025 });
    expect(getInput()).toHaveValue("03/2025");
    expect(getPickerContainer()).not.toBeInTheDocument();
  });

  it("should display the month name of the locale when pickerType is month, the short name only for the MMM month format", () => {
    const { getInput, rerender } = renderExt(<InputDate pickerType="month" value={4} />);
    expect(getInput()).toHaveValue(getDateLocale(t).months[4]);

    rerender(<InputDate pickerType="month" value={4} format={{ order: ["month"], monthFormat: "MM" }} />);
    expect(getInput()).toHaveValue(getDateLocale(t).months[4]);

    rerender(<InputDate pickerType="month" value={4} format={{ order: ["month"], monthFormat: "MMM" }} />);
    expect(getInput()).toHaveValue(getDateLocale(t).monthsShort[4]);
  });

  it("should display and parse the month name given in the format prop when pickerType is month-year", () => {
    const onChange = jest.fn();
    const { months, monthsShort } = getDateLocale(t);
    const format = { order: ["month", "year"] as ("month" | "year")[], monthFormat: "MMMM" as const, delimiter: " " };
    const { getInput, rerender } = renderExt(
      <InputDate pickerType="month-year" value={{ month: 1, year: 2025 }} format={format} editable onChange={onChange} />,
    );
    expect(getInput()).toHaveValue(`${months[1]} 2025`);

    fireEvent.change(getInput(), { target: { value: `${months[6]} 2026` } });
    expect(onChange).toHaveBeenCalledWith({ month: 6, year: 2026 });

    rerender(<InputDate pickerType="month-year" value={{ month: 1, year: 2025 }} format={{ ...format, monthFormat: "MMM" }} />);
    expect(getInput()).toHaveValue(`${monthsShort[1]} 2025`);
  });

  it("should trigger the onChange event and close the picker when a year is selected and pickerType is year", async () => {
    const onChange = jest.fn();
    const { getInput, getPickerContainer } = renderExt(<InputDate pickerType="year" value={2025} onChange={onChange} />);

    await userEvent.click(getInput());
    await userEvent.click(screen.getByText("2027"));
    expect(onChange).toHaveBeenCalledWith(2027);
    expect(getInput()).toHaveValue("2027");
    expect(getPickerContainer()).not.toBeInTheDocument();
  });
});
