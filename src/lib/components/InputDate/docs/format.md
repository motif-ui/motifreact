## Formatting

Visible date format can be changed by the **format** prop. The default format is **DD/MM/YYYY**. All the props but
the **order** is optional. Each one of them has default values stated below.

```tsx
type DateFormat = {
  // The order of the date parts
  order: ("day" | "month" | "year")[];
  // The prefix of the date parts. It is possible to prepend any string to the date parts.
  prefix?: string[];
  // default: /
  delimiter?: string;
  // default: DD
  dayFormat?: "DD" | "D";
  // default: MM
  monthFormat?: "MM" | "M";
  // default: YYYY
  yearFormat?: "YYYY" | "YY";
};
```

#### Examples

```tsx
{
  order: ["day", "month", "year"],
  delimiter: " ",
  yearFormat: "YY"
}
// Result -> 31 01 24

{
  order: ["month", "year"],
  delimiter: "",
  prefix:["(", ")-"]
}
// Result -> (12)-2024

{
  order: ["day", "month", "year"],
  delimiter: "--",
  dayFormat: "D",
  monthFormat: "M",
  yearFormat: "YY"
}
// Result -> 1--1--24
```

## Picker type

The **pickerType** prop sets what the input picks, and with it the type of **value** and of the **onChange** argument:

| pickerType         | value                             | Default format |
| ------------------ | --------------------------------- | -------------- |
| `"date"` (default) | `Date`                            | DD/MM/YYYY     |
| `"month-year"`     | `{ month: number; year: number }` | MM/YYYY        |
| `"month"`          | `number` (month index, 0-11)      | MMMM           |
| `"year"`           | `number`                          | YYYY           |

The **format** prop keeps only the parts the picker type shows; the prefixes of the removed parts are removed with them. If
the format misses a part the picker type needs, the picker type's parts are used in the default order, without prefixes.
The "month" picker type always shows the month name of the current locale: the short name when
**monthFormat** is `"MMM"`, the full name otherwise. A typed "month" value takes the current year.

```tsx
<InputDate pickerType="year" format={{ order: ["day", "month", "year"], prefix: ["*", "-", "#"] }} />
// Result -> #2025

<InputDate pickerType="month-year" format={{ order: ["year", "month"], delimiter: "-" }} />
// Result -> 2025-02

<InputDate pickerType="month-year" format={{ order: ["month", "year"], monthFormat: "MMMM", delimiter: " " }} />
// Result -> February 2025 (month name of the current locale)
```
