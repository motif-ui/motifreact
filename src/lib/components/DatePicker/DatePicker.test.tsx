import DatePicker from "@/components/DatePicker/DatePicker";
import { render, act } from "@testing-library/react";
import { DatePickerLocale } from "./types";
import { runPickerTests } from "@/components/Motif/Pickers/Picker.test";
import { t, runSnapshotDefaultsAndStandardPropsTest } from "../../../utils/testUtils";
import { StandardPropsWithRef } from "../../../lib/types";
import { getDateLocale } from "src/i18n/helper.ts";

export const runDatePickerCommonTests = () => {
  describe("DatePickerCommon", () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    it("should show today with a different style", () => {
      const { container } = render(<DatePicker />);

      const todayButton = container.firstElementChild?.getElementsByClassName("today")[0];
      expect(todayButton).toHaveTextContent(today.getDate().toString());
    });

    it("should show the next month in the picker when right arrow button in the Day Picker is clicked", () => {
      const { getByText } = render(<DatePicker />);

      act(() => getByText("arrow_forward").click());

      const nextMonth = getByText(getDateLocale(t).months[(month + 1) % 12]);
      expect(nextMonth).toBeInTheDocument();
    });

    it("should show the first month of next the year when the picker currently shows the last month of the year and the right arrow button in the Day Picker is clicked", () => {
      const mockDate = new Date(2025, 11, 31);
      const { getByText } = render(<DatePicker value={mockDate} />);

      act(() => getByText("arrow_forward").click());
      const firstMonth = getByText(getDateLocale(t).months[0]);
      expect(firstMonth).toBeInTheDocument();
      expect(getByText(mockDate.getFullYear() + 1)).toBeInTheDocument();
    });

    it("should show the previous month in the picker when left arrow button in the Day Picker is clicked", () => {
      const { getByText } = render(<DatePicker />);

      act(() => getByText("arrow_back").click());
      const previousMonth = getByText(getDateLocale(t).months[(month - 1 + 12) % 12]);
      expect(previousMonth).toBeInTheDocument();
    });

    it("should show the last month of previous the year when the picker currently shows the first month of the year and the left arrow button in the Day Picker is clicked", () => {
      const mockDate = new Date(2025, 0, 1);
      const { getByText } = render(<DatePicker value={mockDate} />);

      act(() => getByText("arrow_back").click());
      const lastMonth = getByText(getDateLocale(t).months[11]);
      expect(lastMonth).toBeInTheDocument();
      expect(getByText(mockDate.getFullYear() - 1)).toBeInTheDocument();
    });

    it("should show the next year in the picker when right arrow button in the Month Picker is clicked", () => {
      const { getByText } = render(<DatePicker />);

      const monthButton = getByText(getDateLocale(t).months[month]);
      act(() => monthButton.click());

      act(() => getByText("arrow_forward").click());
      expect(getByText(year + 1)).toBeInTheDocument();
    });

    it("should shift the list of years by 16 when back or forward arrow is clicked in the Year Picker", () => {
      const { getByText, getByTestId } = render(<DatePicker />);

      act(() => getByText(year).click());

      const backArrow = getByText("arrow_back");
      const forwardArrow = getByText("arrow_forward");

      const firstYearInList = parseInt(getByTestId("DatePickerYearsContainer").firstElementChild!.textContent);

      act(() => backArrow.click());
      expect(getByText(firstYearInList - 16)).toBeInTheDocument();

      act(() => forwardArrow.click());
      act(() => forwardArrow.click());
      expect(getByText((firstYearInList + 16).toString())).toBeInTheDocument();
    });

    it("should correctly render the days of month which is currently visible", () => {
      const { getAllByText, getByTestId } = render(<DatePicker value={new Date(2024, 3, 12)} />);

      const dateApril2024 = new Date(2024, 3, 1);
      const daysOfApril2024 = Array.from({ length: dateApril2024.getDate() }, (_, i) => i + 1);
      daysOfApril2024.forEach(day => expect(getAllByText(day)[0]).not.toHaveAttribute("disabled", true));

      const dayButtons = (getByTestId("DatePickerDayContainer") as HTMLDivElement).getElementsByTagName("button");
      expect(dayButtons).toHaveLength(35);

      const day18 = dayButtons[17];
      expect(day18).toHaveTextContent("18");

      const nextMonthsDay2 = dayButtons[31];
      expect(nextMonthsDay2).toHaveTextContent("2");
    });

    it("should render the Year Picker when the year in the Day Picker is clicked. Then it should return to the Day Picker, when a year is clicked in the opened Year Picker", () => {
      const { getByText, getByTestId, queryByTestId } = render(<DatePicker />);

      act(() => getByText(year).click());
      expect(getByTestId("DatePickerYearsContainer")).toBeInTheDocument();

      act(() => getByText(year).click());
      expect(queryByTestId("DatePickerYearsContainer")).not.toBeInTheDocument();
      expect(getByText(year)).toBeInTheDocument();
    });

    it("should open the Year Picker when the year in the Month Picker is clicked. Then it should return to the Month Picker when a year is clicked in the opened Year Picker", () => {
      const { getByText, getByTestId, queryByTestId } = render(<DatePicker />);

      act(() => getByText(getDateLocale(t).months[month]).click());
      expect(getByTestId("DatePickerMonthsContainer")).toBeInTheDocument();
      act(() => getByText(year).click());
      expect(getByTestId("DatePickerYearsContainer")).toBeInTheDocument();

      act(() => getByText(year).click());
      expect(queryByTestId("DatePickerYearsContainer")).not.toBeInTheDocument();
      expect(getByTestId("DatePickerMonthsContainer")).toBeInTheDocument();
    });

    it("should show the first and last years of the page in the header and the current year in the years list of the Year Picker", () => {
      const { getByText, getByTestId } = render(<DatePicker />);

      act(() => getByText(year).click());
      expect(getByText(`${year - 8} - ${year + 7}`).closest("div")).toHaveClass("headerMonthYearButtonContainer");
      expect(getByTestId("DatePickerYearsContainer")).toContainElement(getByText(year));
    });

    it("should render the previous month's last days and the next month's first days in the picker as disabled when number of weeks in the current month leaves extra space in the picker", () => {
      const getDaysInfo = (year: number, month: number, firstDayOfTheWeek: number) => {
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // days from the previous month to be displayed
        const prevMonthDays = (firstDayOfMonth - firstDayOfTheWeek + 7) % 7;
        const prevMonthLastDate = new Date(year, month, 0).getDate();
        const lastDaysOfPrevMonth = Array.from({ length: prevMonthDays }, (_, i) => (prevMonthLastDate - prevMonthDays + 1 + i).toString());

        // days from the next month to be displayed
        const totalGridCells = Math.ceil((prevMonthDays + daysInMonth) / 7) * 7;
        const nextMonthDays = totalGridCells - (prevMonthDays + daysInMonth);
        const firstDaysOfNextMonth = Array.from({ length: nextMonthDays }, (_, i) => (i + 1).toString());

        // total number of days to show
        const totalNumberOfDaysToShow = prevMonthDays + daysInMonth + nextMonthDays;

        return { lastDaysOfPrevMonth, firstDaysOfNextMonth, totalNumberOfDaysToShow };
      };

      const dateSeptember2024 = new Date(2024, 8, 1);
      const firstDayOfTheWeek = 1; // Monday
      const daysInfo = getDaysInfo(dateSeptember2024.getFullYear(), dateSeptember2024.getMonth(), firstDayOfTheWeek);

      const { getByTestId } = render(<DatePicker value={dateSeptember2024} />);

      const dayButtons = (getByTestId("DatePickerDayContainer") as HTMLDivElement).getElementsByTagName("button");
      expect(dayButtons).toHaveLength(daysInfo.totalNumberOfDaysToShow);

      daysInfo.lastDaysOfPrevMonth.forEach((day, index) => {
        const dayButton = dayButtons[index];
        expect(dayButton.textContent).toBe(day);
        expect(dayButton).toBeDisabled();
      });

      daysInfo.firstDaysOfNextMonth.forEach((day, index) => {
        const dayButton = dayButtons[36 + index];
        expect(dayButton.textContent).toBe(day);
        expect(dayButton).toBeDisabled();
      });
    });

    it("should render the Month Picker when the month name in the Day Picker is clicked. Then it should return to the Day Picker when a month is clicked in the opened Month Picker", () => {
      const { getByText, getByTestId, queryByTestId } = render(<DatePicker />);

      act(() => getByText(getDateLocale(t).months[month]).click());
      expect(getByTestId("DatePickerMonthsContainer")).toBeInTheDocument();

      act(() => getByText(getDateLocale(t).monthsShort[month]).click());
      expect(queryByTestId("DatePickerMonthsContainer")).not.toBeInTheDocument();
      expect(getByText(getDateLocale(t).months[month])).toBeInTheDocument();
    });

    it("should not show the same day of today in different style when the today is not in the currently visible month and year", () => {
      const { container, getByText } = render(<DatePicker />);

      act(() => getByText("arrow_forward").click());
      expect(container.firstElementChild?.getElementsByClassName("today")).toHaveLength(0);

      act(() => getByText("arrow_back").click());
      expect(container.firstElementChild?.getElementsByClassName("today")).toHaveLength(1);
      act(() => getByText(year).click());
      act(() => getByText(year + 1).click());
      expect(container.firstElementChild?.getElementsByClassName("today")).toHaveLength(0);
    });

    it("should not show the selected day in the Day Picker when the selected day is not in the currently visible month and year", () => {
      const date = new Date(2025, 1, 1);
      const { getByText, getAllByText } = render(<DatePicker value={date} />);

      act(() => getByText("arrow_forward").click());
      getAllByText("1").forEach(day => expect(day).not.toHaveClass("selected"));

      act(() => getAllByText("28")[1].click());
      act(() => getByText("arrow_back").click());
      getAllByText("28").forEach(day => expect(day).not.toHaveClass("selected"));

      act(() => getAllByText("28")[1].click());
      act(() => getByText("2025").click());
      act(() => getByText("2026").click());
      getAllByText("28").forEach(day => expect(day).not.toHaveClass("selected"));
    });

    it("should show the current year as selected in the Year Picker", () => {
      const { getByText } = render(<DatePicker />);

      act(() => getByText(year).click());

      expect(getByText(year)).toHaveClass("selected");
    });

    it("should show the current month as selected in the Month Picker", () => {
      const { getByText } = render(<DatePicker />);

      act(() => getByText(getDateLocale(t).months[month]).click());

      const monthButton = getByText(getDateLocale(t).monthsShort[month]);
      expect(monthButton).toHaveClass("selected");
    });

    it("should not show the name of the current month as selected when any arrow button in the Month Picker is clicked and the current year is changed", () => {
      const { getByText } = render(<DatePicker />);

      act(() => getByText(getDateLocale(t).months[month]).click());
      const monthButton = getByText(getDateLocale(t).monthsShort[month]);
      expect(monthButton).toHaveClass("selected");

      act(() => getByText("arrow_forward").click());
      expect(monthButton).not.toHaveClass("selected");

      act(() => getByText("arrow_back").click());
      act(() => getByText("arrow_back").click());
      expect(monthButton).not.toHaveClass("selected");
    });

    it("should still show the correct day as selected when the month is changed and set back to the original month", () => {
      const date = new Date(2025, 1, 1);
      const { getByText, getAllByText } = render(<DatePicker value={date} />);

      expect(getAllByText("1")[0]).toHaveClass("selected");
      act(() => getByText("arrow_forward").click());
      expect(getAllByText("1")[0]).not.toHaveClass("selected");
      act(() => getByText("arrow_back").click());
      expect(getAllByText("1")[0]).toHaveClass("selected");
    });
  });
};

describe("DatePicker", () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  runPickerTests();

  runDatePickerCommonTests();

  runSnapshotDefaultsAndStandardPropsTest(
    (props: StandardPropsWithRef<HTMLDivElement>) => render(<DatePicker value={new Date(2000, 1, 15)} {...props} />),
    {
      assertDefaults: ({ getByText, getByTestId }) => {
        // variant: borderless
        expect(getByTestId("Picker")).toHaveClass("borderless");
        // locale: English
        expect(getByText("Mo")).toBeInTheDocument();
        expect(getByText("Tu")).toBeInTheDocument();
        expect(getByText("We")).toBeInTheDocument();
        expect(getByText(getDateLocale(t).months[new Date(2000, 1).getMonth()])).toBeInTheDocument();
        // size: md
        expect(getByTestId("Picker")).toHaveClass("md");
        // pickerType: date
        expect(getByTestId("DatePickerDayContainer")).toBeInTheDocument();
      },
    },
  );

  it("should not render clear and ok buttons when removeActionButtons is set to true", () => {
    const { rerender, queryByText } = render(<DatePicker />);
    expect(queryByText("Clear")).toBeInTheDocument();
    expect(queryByText("OK")).toBeInTheDocument();

    rerender(<DatePicker removeActionButtons />);
    expect(queryByText("Clear")).not.toBeInTheDocument();
    expect(queryByText("OK")).not.toBeInTheDocument();
  });

  it("should fire onPickerChange event with 'month' parameter when the picker is switched to Month Picker", () => {
    const onPickerChange = jest.fn();
    const { getByText, queryByText } = render(<DatePicker onPickerChange={onPickerChange} />);

    const monthButton = getByText(getDateLocale(t).months[month]);
    act(() => monthButton.click());
    expect(onPickerChange).toHaveBeenNthCalledWith(1, "month");

    const yearButtonInMonthPicker = getByText(year);
    act(() => yearButtonInMonthPicker.click());

    const newYearButton = queryByText(year + 1) ?? queryByText(year - 1);
    act(() => newYearButton!.click());
    expect(onPickerChange).toHaveBeenNthCalledWith(3, "month");
  });

  it("should fire onPickerChange event with 'day' parameter when the picker is switched to Day Picker", () => {
    const onPickerChange = jest.fn();
    const { getByText, queryByText } = render(<DatePicker onPickerChange={onPickerChange} />);

    const monthButton = getByText(getDateLocale(t).months[month]);
    act(() => monthButton.click());

    const newMonthButton = getByText(getDateLocale(t).monthsShort[(month + 1) % 12]);
    act(() => newMonthButton.click());
    expect(onPickerChange).toHaveBeenNthCalledWith(2, "day");

    const yearButton = getByText(year);
    act(() => yearButton.click());

    const newYearButton = queryByText(year + 1) ?? queryByText(year - 1);
    act(() => newYearButton!.click());
    expect(onPickerChange).toHaveBeenNthCalledWith(4, "day");
  });

  it("should fire onPickerChange event with 'year' parameter when the picker is switched to Year Picker", () => {
    const onPickerChange = jest.fn();
    const { getByText, queryByText } = render(<DatePicker onPickerChange={onPickerChange} />);

    const yearButton = getByText(year);
    act(() => yearButton.click());
    expect(onPickerChange).toHaveBeenNthCalledWith(1, "year");

    const newYearInYearPicker = queryByText(year + 1) ?? queryByText(year - 1);
    const newYear = parseInt(newYearInYearPicker!.textContent);
    act(() => newYearInYearPicker!.click());

    const monthButton = getByText(getDateLocale(t).months[month]);
    act(() => monthButton.click());

    const yearButtonInMonthPicker = getByText(newYear);
    act(() => yearButtonInMonthPicker.click());
    expect(onPickerChange).toHaveBeenNthCalledWith(4, "year");
  });

  it("should fire onDateChange event when a day is selected and is different than the currently selected day", () => {
    const onDateChange = jest.fn();
    const { getByText } = render(<DatePicker onDateChange={onDateChange} />);

    const dayButton = getByText("10");
    act(() => dayButton.click());
    expect(onDateChange).toHaveBeenCalledWith(new Date(year, month, 10));

    act(() => dayButton.click());
    expect(onDateChange).not.toHaveBeenCalledTimes(2);
  });

  it("should fire onDateChange when the selected date is cleared", () => {
    const onDateChange = jest.fn();
    const { getByText } = render(<DatePicker value={today} onDateChange={onDateChange} />);

    act(() => getByText("Clear").click());
    expect(onDateChange).toHaveBeenCalledWith(undefined);
  });

  it("should clear the selected date when clear button is clicked", () => {
    const { getByText } = render(<DatePicker value={new Date(year, month, 10)} />);

    const day10Button = getByText("10");
    expect(day10Button).toHaveClass("selected");

    const clearButton = getByText("Clear");
    act(() => clearButton.click());
    expect(day10Button).not.toHaveClass("selected");
  });

  it("should fire onOkClick event when the OK button is clicked", () => {
    const onOkClick = jest.fn();
    const { getByText } = render(<DatePicker onOkClick={onOkClick} />);

    const okButton = getByText("OK");
    const day10Button = getByText("10");

    act(() => okButton.click());
    expect(onOkClick).toHaveBeenCalledWith(undefined);

    act(() => day10Button.click());
    act(() => okButton.click());
    expect(onOkClick).toHaveBeenCalledWith(new Date(year, month, 10));
  });

  it("should reflect the locale given in the locale prop", () => {
    const LOCALE_DATE_ES_ES: DatePickerLocale = {
      months: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
      monthsShort: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
      weekDays: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"],
    };
    const { getByText } = render(<DatePicker locale={LOCALE_DATE_ES_ES} value={new Date(2025, 3, 10)} />);

    // Weekdays
    expect(getByText("Do")).toBeInTheDocument();
    expect(getByText("Vi")).toBeInTheDocument();

    // Month names
    const monthButton = getByText("Abril");
    expect(monthButton).toBeInTheDocument();

    // Month names short
    act(() => monthButton.click());
    expect(getByText("Dic")).toBeInTheDocument();
  });

  it("should reflect the day arrangement given in the firstDayOfWeek prop", () => {
    const { container } = render(<DatePicker firstDayOfWeek={3} value={new Date(2025, 3, 10)} />);
    expect(container.firstElementChild?.getElementsByClassName("weekDays")[0].firstElementChild?.textContent).toBe("We");
  });

  it("should render the given value in the value prop as selected", () => {
    const dateToSelect = new Date(2018, 3, 10);
    const { getByText } = render(<DatePicker value={dateToSelect} />);

    expect(getByText(dateToSelect.getDate())).toHaveClass("selected");
    expect(getByText(getDateLocale(t).months[dateToSelect.getMonth()])).toBeInTheDocument();
    expect(getByText(dateToSelect.getFullYear())).toBeInTheDocument();
  });

  it("should show only the twelve months with the month in the value prop selected when pickerType is month", () => {
    const { getByTestId, getByText, queryByText } = render(<DatePicker pickerType="month" value={3} />);

    expect(getByTestId("DatePickerMonthsContainer").children).toHaveLength(12);
    expect(queryByText("arrow_back")).not.toBeInTheDocument();
    expect(getByText(getDateLocale(t).monthsShort[3])).toHaveClass("selected");
  });

  it("should call onDateChange with only the month when pickerType is month and another month is clicked, but not when the selected one is clicked", () => {
    const onDateChange = jest.fn();
    const { getByText } = render(<DatePicker pickerType="month" value={3} onDateChange={onDateChange} />);

    act(() => getByText(getDateLocale(t).monthsShort[3]).click());
    expect(onDateChange).not.toHaveBeenCalled();

    act(() => getByText(getDateLocale(t).monthsShort[0]).click());
    expect(onDateChange).toHaveBeenCalledTimes(1);
    expect(onDateChange).toHaveBeenCalledWith(0);
    expect(getByText(getDateLocale(t).monthsShort[0])).toHaveClass("selected");
    expect(getByText(getDateLocale(t).monthsShort[3])).not.toHaveClass("selected");
  });

  it("should call onOkClick with only the selected month when pickerType is month", () => {
    const onOkClick = jest.fn();
    const { getByText } = render(<DatePicker pickerType="month" onOkClick={onOkClick} />);

    act(() => getByText("OK").click());
    expect(onOkClick).toHaveBeenLastCalledWith(undefined);

    act(() => getByText(getDateLocale(t).monthsShort[5]).click());
    act(() => getByText("OK").click());
    expect(onOkClick).toHaveBeenLastCalledWith(5);
  });

  it("should keep the selection when pickerType is month and the parent renders again with an equal value object", () => {
    const { rerender, getByText } = render(<DatePicker pickerType="month" value={3} />);

    act(() => getByText(getDateLocale(t).monthsShort[0]).click());
    rerender(<DatePicker pickerType="month" value={3} />);
    expect(getByText(getDateLocale(t).monthsShort[0])).toHaveClass("selected");

    rerender(<DatePicker pickerType="month" value={7} />);
    expect(getByText(getDateLocale(t).monthsShort[7])).toHaveClass("selected");
  });

  it("should show the years around the year in the value prop with it selected when pickerType is year", () => {
    const { getByTestId, getByText } = render(<DatePicker pickerType="year" value={2013} />);

    expect(getByTestId("DatePickerYearsContainer").firstElementChild).toHaveTextContent("2005");
    expect(getByText("2005 - 2020")).toBeDisabled();
    expect(getByText(2013)).toHaveClass("selected");
  });

  it("should not select any year when pickerType is year and there is no value", () => {
    const { getByTestId } = render(<DatePicker pickerType="year" />);
    expect(getByTestId("DatePickerYearsContainer").querySelector(".selected")).toBeNull();
  });

  it("should call onDateChange and onOkClick with only the year and stay on the Year Picker when pickerType is year, but not call onDateChange when the selected year is clicked", () => {
    const onDateChange = jest.fn();
    const onOkClick = jest.fn();
    const { getByText, getByTestId } = render(
      <DatePicker pickerType="year" value={2013} onDateChange={onDateChange} onOkClick={onOkClick} />,
    );

    act(() => getByText(2013).click());
    expect(onDateChange).not.toHaveBeenCalled();

    act(() => getByText(2018).click());
    expect(onDateChange).toHaveBeenCalledTimes(1);
    expect(onDateChange).toHaveBeenCalledWith(2018);
    expect(getByText(2018)).toHaveClass("selected");
    expect(getByTestId("DatePickerYearsContainer").firstElementChild).toHaveTextContent("2005");

    act(() => getByText("OK").click());
    expect(onOkClick).toHaveBeenCalledWith(2018);
  });

  it("should open on the Month Picker with the month of the value prop selected only in its year when pickerType is month-year", () => {
    const { getByText } = render(<DatePicker pickerType="month-year" value={{ month: 1, year: 2013 }} />);

    expect(getByText(2013)).toBeInTheDocument();
    expect(getByText(getDateLocale(t).monthsShort[1])).toHaveClass("selected");

    act(() => getByText("arrow_forward").click());
    expect(getByText(2014)).toBeInTheDocument();
    expect(getByText(getDateLocale(t).monthsShort[1])).not.toHaveClass("selected");
  });

  it("should return to the Month Picker when a year is picked and call onDateChange and onOkClick with the month and the year when pickerType is month-year", () => {
    const onDateChange = jest.fn();
    const onOkClick = jest.fn();
    const { getByText, getByTestId } = render(
      <DatePicker pickerType="month-year" value={{ month: 1, year: 2013 }} onDateChange={onDateChange} onOkClick={onOkClick} />,
    );

    act(() => getByText(2013).click());
    act(() => getByText(2016).click());
    expect(getByTestId("DatePickerMonthsContainer")).toBeInTheDocument();
    expect(onDateChange).not.toHaveBeenCalled();

    act(() => getByText(getDateLocale(t).monthsShort[1]).click());
    expect(onDateChange).toHaveBeenCalledWith({ month: 1, year: 2016 });

    act(() => getByText("OK").click());
    expect(onOkClick).toHaveBeenCalledWith({ month: 1, year: 2016 });
  });

  it("should keep the shown month when the parent renders again with an equal inline Date value", () => {
    const { rerender, getByText } = render(<DatePicker value={new Date(2013, 1, 18)} />);

    act(() => getByText("arrow_forward").click());
    rerender(<DatePicker value={new Date(2013, 1, 18)} />);
    expect(getByText(getDateLocale(t).months[2])).toBeInTheDocument();

    rerender(<DatePicker value={new Date(2016, 5, 1)} />);
    expect(getByText(getDateLocale(t).months[5])).toBeInTheDocument();
    expect(getByText(2016)).toBeInTheDocument();
  });

  it("should keep the selection when pickerType is month-year and the parent renders again with an equal value object", () => {
    const { rerender, getByText } = render(<DatePicker pickerType="month-year" value={{ month: 1, year: 2013 }} />);

    act(() => getByText(getDateLocale(t).monthsShort[5]).click());
    rerender(<DatePicker pickerType="month-year" value={{ month: 1, year: 2013 }} />);
    expect(getByText(getDateLocale(t).monthsShort[5])).toHaveClass("selected");
    expect(getByText(getDateLocale(t).monthsShort[1])).not.toHaveClass("selected");
  });

  it("should select nothing instead of crashing when pickerType is month-year and the value is not an object", () => {
    const { getByTestId } = render(<DatePicker pickerType="month-year" value={2013 as unknown as { month: number; year: number }} />);
    expect(getByTestId("DatePickerMonthsContainer").querySelector(".selected")).toBeNull();
  });
});
