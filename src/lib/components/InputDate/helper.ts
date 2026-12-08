import { DateFormat, defaultDateFormat } from "../Motif/Pickers/types";
import { DateUtils } from "../../../utils/dateUtils";
import { DatePickerLocale, DatePickerType } from "@/components/DatePicker/types";

/**
 * The date parts each picker type can show, in the default order
 */
const pickerTypeParts: Record<DatePickerType, DateFormat["order"]> = {
  date: ["day", "month", "year"],
  "month-year": ["month", "year"],
  month: ["month"],
  year: ["year"],
};

/**
 * Merges the given format with the default one and keeps only the parts the picker type allows, with their prefixes. If the
 * filtered order misses a part the picker type needs, the picker type's parts are used in their default order, without
 * prefixes. The month picker shows the month name of the locale: the short name for the MMM month format, the full name
 * otherwise.
 */
export const resolveDateFormat = (format: Partial<DateFormat> | undefined, pickerType: DatePickerType = "date"): DateFormat => {
  const merged = { ...defaultDateFormat, ...format };
  if (pickerType === "date") return merged;

  const { order, prefix = [] } = merged;
  const keptIndexes = order.map((part, index) => (pickerTypeParts[pickerType].includes(part) ? index : -1)).filter(index => index !== -1);
  const keptOrder = keptIndexes.map(index => order[index]);
  const hasAllParts = pickerTypeParts[pickerType].every(part => keptOrder.includes(part));

  return {
    ...merged,
    order: hasAllParts ? keptOrder : pickerTypeParts[pickerType],
    prefix: hasAllParts ? keptIndexes.map(index => prefix[index] ?? "") : [],
    ...(pickerType === "month" && { monthFormat: merged.monthFormat === "MMM" ? "MMM" : "MMMM" }),
  };
};

type DateParts = {
  day?: string;
  month?: string;
  year?: string;
};

/**
 * Formats a Date object according to the specified format
 */
export const formatDate = (date: Date | undefined, format: DateFormat, locale: DatePickerLocale) => {
  if (!date) return "";
  const { order, delimiter, dayFormat, monthFormat, yearFormat, prefix = [] } = format;

  // Format parts functions
  const formatDay = (day: number): string => {
    const dayString = day.toString();
    return dayFormat === "DD" ? dayString.padStart(2, "0") : dayString;
  };

  const formatMonth = (monthIndex: number): string => {
    const monthNumber = monthIndex + 1;

    switch (monthFormat) {
      case "M":
        return monthNumber.toString();
      case "MM":
        return monthNumber.toString().padStart(2, "0");
      case "MMM":
        return locale.monthsShort[monthIndex];
      case "MMMM":
        return locale.months[monthIndex];
      default:
        return monthNumber.toString();
    }
  };

  const formatYear = (year: number): string => {
    const yearString = year.toString();
    return yearFormat === "YY" ? yearString.slice(-2) : yearFormat === "YYYY" ? yearString.padStart(4, "0") : yearString;
  };

  // Create formatter map
  const formatters: Record<string, () => string> = {
    day: () => formatDay(date.getDate()),
    month: () => formatMonth(date.getMonth()),
    year: () => formatYear(date.getFullYear()),
  };

  // Format each part with its corresponding prefix
  const formattedParts = order.map((part, index) => {
    const formattedValue = formatters[part]();
    const prefixValue = prefix[index] || "";
    return `${prefixValue}${formattedValue}`;
  });

  return formattedParts.join(delimiter);
};

/**
 * Validates and parses a date string according to the specified format and returns a Date object
 */
export const parseDate = (
  dateString: string,
  format: DateFormat,
  locale: DatePickerLocale,
  pickerType: DatePickerType = "date",
): Date | undefined => {
  const { order, delimiter, dayFormat, monthFormat, yearFormat, prefix = [] } = format;

  // Extract and validate string parts
  const extractDateParts = (): DateParts | null => {
    const parts = delimiter ? dateString.split(delimiter) : [dateString];

    if (parts.length !== order.length) {
      return null;
    }

    return order.reduce<DateParts | null>((acc, curr, index) => {
      if (acc === null) return null;

      const part = parts[index];
      const expectedPrefix = prefix[index] || "";

      if (expectedPrefix && !part.startsWith(expectedPrefix)) {
        return null;
      }

      const value = expectedPrefix ? part.slice(expectedPrefix.length) : part;

      return { ...acc, [curr]: value };
    }, {});
  };

  const dateValues = extractDateParts();
  if (!dateValues) {
    return undefined;
  }

  // Ensure all parts are present and valid
  const isPartsPresentAndValid = order.every(key => {
    const value = dateValues[key];
    if (!value) return false;

    switch (key) {
      case "day":
        return DateUtils.isValidDay(value, dayFormat);
      case "month":
        return DateUtils.isValidMonth(value, locale, monthFormat);
      case "year":
        return DateUtils.isValidYear(value, yearFormat);
      default:
        return false;
    }
  });

  if (!isPartsPresentAndValid) {
    return undefined;
  }

  const hasPart = (part: keyof DateParts) => !!dateValues[part];
  if (!pickerTypeParts[pickerType].every(hasPart)) {
    return undefined;
  }

  const parseMonth = (value: string): number => {
    if (monthFormat === "MMM" || monthFormat === "MMMM") {
      const months = monthFormat === "MMM" ? locale.monthsShort : locale.months;
      return months.indexOf(value) + 1;
    }
    return parseInt(value, 10);
  };

  // Parse numeric values
  const year = hasPart("year") ? parseInt(dateValues.year ?? "", 10) : new Date().getFullYear();
  const fullYear = hasPart("year") && yearFormat === "YY" ? 2000 + year : year;
  const month = hasPart("month") ? parseMonth(dateValues.month ?? "") : 1;
  const day = hasPart("day") ? parseInt(dateValues.day ?? "", 10) : 1;

  // Create and validate date
  const date = new Date(fullYear, month - 1, day);
  const isValid = date.getTime() && date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === fullYear;

  return isValid ? date : undefined;
};
