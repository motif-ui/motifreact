import { cleanup, fireEvent, render, screen, act, within } from "@testing-library/react";
import { runIconPropTest, runSnapshotDefaultsAndStandardPropsTest } from "../../../../utils/testUtils.tsx";
import { StandardPropsWithRef } from "../../../types.ts";
import { SelectGroupItem, SelectItem } from "@/components/Select/types.ts";
import { Select, Validations } from "../../../index.ts";
import { userEvent } from "@testing-library/user-event";
import { InputSize } from "../../Form/types.ts";
import Form from "@/components/Form";
import { createRef, useEffect, useState } from "react";
import { t } from "../../../../utils/testUtils.tsx";
import MotifProvider from "../../../motif/context/MotifProvider.tsx";
import { mediaQueries } from "../../../hooks/useMediaQuery.ts";

describe("Select", () => {
  const data: (SelectGroupItem | SelectItem)[] = [
    { label: "Item 1", value: "i1" },
    { label: "Item 2", value: "i2" },
  ];

  const mockPointer = (coarse: boolean) => {
    window.matchMedia = jest.fn((query: string) => ({
      matches: coarse && query === mediaQueries.touch,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })) as unknown as typeof window.matchMedia;
  };

  afterEach(() => {
    delete (window as Partial<Window>).matchMedia;
  });

  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) => render(<Select data={data} {...props} />));

  it("should display given icon in the icon prop", () => {
    runIconPropTest(icon => render(<Select data={data} icon={icon} />), "iconLeft");
  });

  it("should display placeholder when placeholder prop is set", () => {
    render(<Select data={data} placeholder={t("g.selectPlease")} />);
    expect(screen.queryByPlaceholderText(t("g.selectPlease"))).toBeInTheDocument();
  });

  it("should load combobox with given data by data prop", () => {
    render(<Select data={data} />);
    fireEvent.click(screen.queryByRole("combobox")!);
    expect(screen.queryByText("Item 1")).toBeInTheDocument();
    expect(screen.queryByText("Item 2")).toBeInTheDocument();
  });

  it("should allow multiple selection when multiple prop is true", async () => {
    render(<Select data={data} multiple />);

    const user = userEvent.setup();
    await user.click(screen.queryByRole("combobox")!);
    // select
    await user.click(screen.queryByText("Item 1")!);
    await user.click(screen.queryByText("Item 2")!);
    // close
    await user.click(document.body);

    expect(screen.queryByDisplayValue("Item 1, Item 2")).toBeInTheDocument();
  });

  it("should show selected labels separately when multiple is true and filterable is true", async () => {
    render(<Select data={data} multiple filterable />);

    const user = userEvent.setup();
    await user.click(screen.queryByRole("combobox")!);
    // select
    await user.click(screen.queryByText("Item 2")!);
    await user.click(screen.queryByText("Item 1")!);
    // close
    await user.click(document.body);

    expect(screen.queryByDisplayValue("Item 2, Item 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Item 1")).toBeInTheDocument();
    expect(screen.queryByText("Item 2")).toBeInTheDocument();
  });

  it("should display loading icon when loading prop is true", () => {
    const { rerender } = render(<Select data={data} loading />);
    const progress = screen.queryByTestId("progressCircle");
    expect(progress).toBeInTheDocument();
    expect(progress).toHaveClass("indeterminate");
    expect(screen.queryByText("arrow_drop_down")).not.toBeInTheDocument();

    rerender(<Select data={data} />);
    expect(screen.queryByText("cached")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toHaveClass("loading");
    expect(screen.queryByText("arrow_drop_down")).toBeInTheDocument();
    expect(screen.queryByText("arrow_drop_down")).toHaveClass("arrowDown");
  });

  it("should preselect the items that matches the given values", () => {
    render(<Select data={data} value={["i1"]} />);
    expect(screen.queryByDisplayValue("Item 1")).toBeInTheDocument();
    fireEvent.click(screen.queryByRole("combobox")!);
    expect(screen.queryAllByRole("checkbox")[0]).toBeChecked();
    expect(screen.queryAllByRole("checkbox")[1]).not.toBeChecked();

    cleanup();

    render(<Select data={data} multiple value={["i1", "i2"]} />);
    expect(screen.queryByDisplayValue("Item 1, Item 2")).toBeInTheDocument();
    fireEvent.click(screen.queryByRole("combobox")!);
    expect(screen.queryAllByRole("checkbox")[0]).toBeChecked();
    expect(screen.queryAllByRole("checkbox")[1]).toBeChecked();

    cleanup();

    render(<Select data={data} value={["i3"]} />);
    fireEvent.click(screen.queryByRole("combobox")!);
    expect(screen.queryAllByRole("checkbox")[0]).not.toBeChecked();
    expect(screen.queryAllByRole("checkbox")[1]).not.toBeChecked();
  });

  it("should display success when success prop is true", () => {
    const { container } = render(<Select data={data} success />);
    expect(container.firstElementChild).toHaveClass("success");
  });

  it("should be rendered with the given size in size prop", () => {
    const sizes: InputSize[] = ["xs", "sm", "md", "lg"];
    sizes.forEach(size => {
      const { container } = render(<Select data={data} size={size} />);
      expect(container.firstElementChild).toHaveClass(size);
    });
  });

  it("should fire onChange event when any select option is clicked", () => {
    const handleChange = jest.fn();
    render(<Select data={data} onChange={handleChange} />);
    fireEvent.click(screen.queryByRole("combobox")!);
    fireEvent.click(screen.queryByText("Item 1")!);
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("should be rendered as disabled when disabled prop is true", async () => {
    const handleChange = jest.fn();
    const user = userEvent.setup();
    render(<Select data={data} disabled onChange={handleChange} />);
    const combobox = screen.queryByRole("combobox");
    expect(combobox).toHaveClass("disabled");
    await user.click(combobox!);
    await user.click(screen.queryByText("Item 1")!);
    expect(handleChange).not.toHaveBeenCalled();
    expect(combobox?.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should leave the tab order when disabled prop is true", async () => {
    render(<Select data={data} disabled />);
    const combobox = screen.queryByRole("combobox");
    expect(combobox).toHaveAttribute("aria-disabled", "true");
    expect(combobox).not.toHaveAttribute("tabindex");

    await userEvent.setup().tab();
    expect(document.body).toHaveFocus();
  });

  it.each([["readOnly"], ["loading"]])("should stay in the tab order when %s prop is true", async mode => {
    render(<Select data={data} {...{ [mode]: true }} />);
    await userEvent.setup().tab();
    expect(screen.queryByRole("combobox")).toHaveFocus();
  });

  it("should be rendered as readOnly when readOnly prop is true", async () => {
    const handleChange = jest.fn();
    const user = userEvent.setup();
    render(<Select data={data} readOnly onChange={handleChange} />);
    const combobox = screen.queryByRole("combobox");
    expect(combobox).toHaveClass("readOnly");
    expect(combobox).not.toHaveClass("disabled");
    await user.click(combobox!);
    await user.click(screen.queryByText("Item 1")!);
    expect(handleChange).not.toHaveBeenCalled();
    expect(combobox?.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should display error when error prop is true", () => {
    const { container } = render(<Select data={data} error />);
    expect(container.firstElementChild).toHaveClass("error");
  });

  it("should deselect the option when clicked a selected option", () => {
    render(<Select data={data} />);
    fireEvent.click(screen.queryByRole("combobox")!);
    fireEvent.click(screen.queryByText("Item 1")!);
    expect(screen.queryByDisplayValue("Item 1")).toBeInTheDocument();
    fireEvent.click(screen.queryByRole("combobox")!);
    fireEvent.click(screen.queryByText("Item 1")!);
    expect(screen.queryByDisplayValue("Item 1")).not.toBeInTheDocument();

    cleanup();

    render(<Select data={data} multiple />);
    fireEvent.click(screen.queryByRole("combobox")!);
    fireEvent.click(screen.queryByText("Item 1")!);
    fireEvent.click(screen.queryByText("Item 2")!);
    expect(screen.queryByDisplayValue("Item 1, Item 2")).toBeInTheDocument();
    fireEvent.click(screen.queryByText("Item 1")!);
    fireEvent.click(screen.queryByText("Item 2")!);
    expect(screen.queryByDisplayValue("Item 1, Item 2")).not.toBeInTheDocument();
  });

  it("should unselect the preselected item(s) given in the value prop", () => {
    render(<Select data={data} value={["i2"]} />);
    expect(screen.queryByDisplayValue("Item 2")).toBeInTheDocument();
    fireEvent.click(screen.queryByRole("combobox")!);
    fireEvent.click(screen.queryByText("Item 2")!);
    expect(screen.queryByDisplayValue("Item 2")).not.toBeInTheDocument();

    cleanup();

    render(<Select data={data} multiple value={["i1", "i2"]} />);
    expect(screen.queryByDisplayValue("Item 1, Item 2")).toBeInTheDocument();
    fireEvent.click(screen.queryByRole("combobox")!);
    fireEvent.click(screen.queryByText("Item 1")!);
    fireEvent.click(screen.queryByText("Item 2")!);
    expect(screen.queryByDisplayValue("Item 1, Item 2")).not.toBeInTheDocument();
  });

  it("should render text input when filterable prop is true", async () => {
    render(<Select data={data} filterable />);
    const user = userEvent.setup();
    await user.click(screen.queryByRole("combobox")!);
    expect(screen.queryByRole("textbox")).toBeInTheDocument();
  });

  it("should filter the options with the text entered in the text input in lower case using basic string match when filterable is true", async () => {
    const groupData: (SelectGroupItem | SelectItem)[] = [
      { label: "Item 1", value: "i1" },
      { label: "Item 2", value: "i2" },
      {
        groupLabel: "Cities",
        groupKey: "cities",
        items: [
          { label: "Ankara", value: "06" },
          { label: "Mexico City", value: "00" },
        ],
      },
      {
        groupLabel: "Districts",
        groupKey: "districs",
        items: [
          { label: "Gölbaşı", value: "golbasi" },
          { label: "Polatlı", value: "polatli" },
          { label: "Çankaya", value: "cankaya" },
        ],
      },
    ];

    render(<Select data={groupData} filterable />);
    const user = userEvent.setup();
    const input = screen.queryByRole("textbox")!;

    await user.click(screen.queryByRole("combobox")!);

    fireEvent.change(input, { target: { value: "1" } });
    expect(screen.queryByText("Item 1")).toBeInTheDocument();
    expect(screen.queryByText("Item 2")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "item" } });
    expect(screen.queryByText("Item 2")).toBeInTheDocument();
    expect(screen.queryByText("Item 1")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "3" } });
    expect(screen.queryByText("Item 2")).not.toBeInTheDocument();
    expect(screen.queryByText("Item 1")).not.toBeInTheDocument();

    // Group: Conflicted search
    fireEvent.change(input, { target: { value: "cit" } });
    expect(screen.queryByText("Item 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Mexico City")).toBeInTheDocument();
    expect(screen.queryByText("Cities")).toBeInTheDocument();

    // Group: Only group label
    fireEvent.change(input, { target: { value: "cities" } });
    expect(screen.queryByText("Item 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Ankara")).toBeInTheDocument();
    expect(screen.queryByText("Mexico City")).toBeInTheDocument();
    expect(screen.queryByText("Cities")).toBeInTheDocument();

    // Group: Only group item label
    // Group: Only group label
    fireEvent.change(input, { target: { value: "city" } });
    expect(screen.queryByText("Item 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Ankara")).not.toBeInTheDocument();
    expect(screen.queryByText("Mexico City")).toBeInTheDocument();
    expect(screen.queryByText("Cities")).toBeInTheDocument();
  });

  it("should restore the selected label when an item is selected and items are filtered but user clicks outside without selecting a new item", async () => {
    render(<Select data={data} value={["i1"]} filterable />);

    expect(screen.queryByDisplayValue("Item 1")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.queryByRole("combobox")!);
    fireEvent.change(screen.queryByRole("textbox")!, { target: { value: "2" } });
    expect(screen.queryByDisplayValue("Item 1")).not.toBeInTheDocument();

    await user.click(document.body);
    expect(screen.queryByDisplayValue("Item 1")).toBeInTheDocument();
  });

  it("should render all the selected items in the input area when multiple items are selected and filterable is true", async () => {
    render(<Select data={data} filterable multiple />);
    const user = userEvent.setup();

    expect(screen.queryByText("Item 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Item 2")).not.toBeInTheDocument();

    await user.click(screen.queryByRole("combobox")!);
    await user.click(screen.queryByText("Item 1")!);
    await user.click(screen.queryByText("Item 2")!);
    await user.click(document.body);

    expect(screen.queryByText("Item 1")).toBeInTheDocument();
    expect(screen.queryByText("Item 2")).toBeInTheDocument();
  });

  it("should remove the selected item from the input area when multiple and filterable props are true and the remove button of the selected item is clicked", async () => {
    render(<Select data={data} value={["i1"]} filterable multiple />);

    expect(screen.queryByText("Item 1")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.queryByTestId("iconButtonTestId")!);
    await user.click(document.body);
    expect(screen.queryByText("Item 1")).not.toBeInTheDocument();
  });

  it.each([["disabled"], ["readOnly"], ["loading"]])(
    "should not render the remove button of the selected items when multiple and filterable props are true and %s is true",
    mode => {
      render(<Select data={data} value={["i1"]} filterable multiple {...{ [mode]: true }} />);

      expect(screen.queryByText("Item 1")).toBeInTheDocument();
      expect(screen.queryByTestId("iconButtonTestId")).not.toBeInTheDocument();
    },
  );

  it("should bring the results under the group when the group label is searched", async () => {
    const data: (SelectGroupItem | SelectItem)[] = [
      { label: "Item 1", value: "i1" },
      { label: "Item 2", value: "i2" },
      {
        groupLabel: "Cities",
        groupKey: "cities",
        items: [
          { label: "İstanbul", value: "34" },
          { label: "Ankara", value: "06" },
          { label: "İzmir", value: "35" },
        ],
      },
      {
        groupLabel: "Districts",
        groupKey: "districs",
        items: [
          { label: "Gölbaşı", value: "golbasi" },
          { label: "Polatlı", value: "polatli" },
          { label: "Çankaya", value: "cankaya" },
        ],
      },
    ];
    render(<Select data={data} filterable />);
    const user = userEvent.setup();
    await user.click(screen.queryByRole("combobox")!);
    fireEvent.change(screen.queryByRole("textbox")!, { target: { value: "Cities" } });
    expect(screen.queryByText("Cities")).toBeInTheDocument();
    expect(screen.queryByText("Ankara")).toBeInTheDocument();
    expect(screen.queryByText("Districts")).not.toBeInTheDocument();
  });

  it("should remove the text in the text input when no item is selected and the user clicks outside", async () => {
    render(<Select data={data} filterable />);
    const user = userEvent.setup();
    await user.click(screen.queryByRole("combobox")!);
    await user.type(screen.queryByRole("textbox")!, "searching text");
    await user.click(document.body);
    expect(screen.queryByDisplayValue("searching text")).not.toBeInTheDocument();
  });

  it("should close the combobox when the user clicks outside regardless of the filterable prop", async () => {
    const validateTheTest = async () => {
      await userEvent.click(screen.queryByRole("combobox")!);
      expect(screen.queryByRole("listbox")).toBeInTheDocument();
      await userEvent.click(document.body);
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    };

    const { rerender } = render(<Select data={data} />);
    await validateTheTest();
    rerender(<Select data={data} filterable />);
    await validateTheTest();
  });

  it("should close the combobox when the user clicks the field again regardless of the filterable prop", async () => {
    const validateTheTest = async () => {
      const inputItself = screen.queryByRole("combobox");
      await userEvent.click(inputItself!);
      expect(screen.queryByRole("listbox")).toBeInTheDocument();
      await userEvent.click(inputItself!);
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    };

    const { rerender } = render(<Select data={data} />);
    await validateTheTest();
    rerender(<Select data={data} filterable />);
    await validateTheTest();
  });

  it("should close the combobox when the user clicks on an item regardless of the filterable prop", async () => {
    const validateTheTest = async () => {
      await userEvent.click(screen.queryByRole("combobox")!);
      expect(screen.queryByRole("listbox")).toBeInTheDocument();
      await userEvent.click(screen.queryByText("Item 1")!);
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    };

    const { rerender } = render(<Select data={data} />);
    await validateTheTest();
    rerender(<Select data={data} filterable />);
    await validateTheTest();
  });

  it("should send asynchronously-set value to the form when Select is used inside a Form", async () => {
    const SelectWithValueSetAsynchronously100MsDelay = () => {
      const [value, setValue] = useState<string>();
      useEffect(() => {
        const timeout = setTimeout(() => setValue("i1"), 100);
        return () => clearTimeout(timeout);
      }, []);

      return (
        <Form onSubmit={jest.fn}>
          <Form.Field name="select" validations={[Validations.Required]}>
            <Select data={data} value={value} />
          </Form.Field>
        </Form>
      );
    };
    render(<SelectWithValueSetAsynchronously100MsDelay />);

    await userEvent.click(screen.getByText(t("g.submit")));
    expect(screen.queryAllByTestId("formField").at(0)).toHaveClass("error");

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    await userEvent.click(screen.getByText(t("g.submit")));
    expect(screen.queryAllByTestId("formField").at(0)).not.toHaveClass("error");
  });

  it("should display value when label is not provided", async () => {
    render(<Select data={[{ value: "i1" }, { label: "Item 2", value: "i2" }]} />);

    const user = userEvent.setup();
    await user.click(screen.queryByRole("combobox")!);
    expect(screen.queryByText("i1")).toBeInTheDocument();
    expect(screen.queryByText("Item 2")).toBeInTheDocument();

    await user.click(screen.queryByText("i1")!);
    expect(screen.queryByDisplayValue("i1")).toBeInTheDocument();

    cleanup();

    // The chip of a selected item, with multiple and filterable
    render(<Select data={[{ value: "i1" }]} value={["i1"]} multiple filterable />);
    expect(screen.queryByText("i1")).toBeInTheDocument();
  });

  it("should apply locale-aware filtering", async () => {
    const chars = ["İ", "ı", "I", "ö", "Ö", "ü", "Ü"];
    const cities = ["ISPARTA", "SÖKE", "ÜRGÜP"];
    const charExpectedCity: Record<string, string> = {
      İ: "ISPARTA",
      ı: "ISPARTA",
      I: "ISPARTA",
      ö: "SÖKE",
      Ö: "SÖKE",
      ü: "ÜRGÜP",
      Ü: "ÜRGÜP",
    };
    const localeData = cities.map(city => ({ label: city, value: city }));

    for (const locale of ["tr", "en"] as const) {
      const { unmount } = render(
        <MotifProvider locale={locale}>
          <Select data={localeData} filterable />
        </MotifProvider>,
      );

      await userEvent.click(screen.queryByRole("combobox")!);
      const input = screen.queryByRole("textbox")!;

      for (const char of chars) {
        fireEvent.change(input, { target: { value: char } });
        const expected = charExpectedCity[char];
        expect(screen.getByText(expected)).toBeInTheDocument();
        cities.filter(c => c !== expected).forEach(other => expect(screen.queryByText(other)).not.toBeInTheDocument());
      }

      unmount();
    }
  });

  it("should render the dropdown in document.body with the size of the select", async () => {
    const { container } = render(<Select data={data} size="sm" />);

    await userEvent.click(screen.queryByRole("combobox")!);
    const listbox = screen.getByRole("listbox");
    expect(container).not.toContainElement(listbox);
    expect(listbox.parentElement).toBe(document.body);
    expect(listbox).toHaveClass("dropdown", "sm");
  });

  it("should keep the dropdown open when clicked inside of it and close it on Escape", async () => {
    render(<Select data={data} multiple />);

    await userEvent.click(screen.queryByRole("combobox")!);
    await userEvent.click(screen.queryByText("Item 1")!);
    expect(screen.queryByRole("listbox")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).toHaveAttribute("aria-expanded", "false");
  });

  it("should close the dropdown when the select becomes disabled while it is open", async () => {
    const { rerender } = render(<Select data={data} />);

    await userEvent.click(screen.queryByRole("combobox")!);
    expect(screen.queryByRole("listbox")).toBeInTheDocument();
    rerender(<Select data={data} disabled />);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).toHaveAttribute("aria-expanded", "false");
  });

  it("should pass the listbox rendered in the body to the ref given in the overlayRef prop", async () => {
    const overlayRef = createRef<HTMLUListElement>();
    render(<Select data={data} overlayRef={overlayRef} />);
    expect(overlayRef.current).toBeNull();

    await userEvent.click(screen.getByRole("combobox"));
    expect(overlayRef.current).toBe(screen.getByRole("listbox"));
    expect(overlayRef.current?.parentElement).toBe(document.body);
  });

  it("should render a native select over the field instead of the listbox when native prop is true", async () => {
    const { container } = render(<Select data={data} native />);
    const root = container.firstElementChild!;
    const combobox = screen.getByRole("combobox");
    expect(root).toHaveClass("native");
    expect(root).not.toHaveAttribute("role");
    expect(root).not.toHaveAttribute("tabindex");
    expect(combobox.tagName).toBe("SELECT");
    expect(combobox).toHaveClass("nativeSelect");
    expect(root).toContainElement(combobox);
    expect(container.querySelector("input")).toHaveAttribute("tabindex", "-1");
    expect(container.querySelector("input")).toHaveAttribute("aria-hidden", "true");

    await userEvent.click(combobox);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should load the native select with given data by data prop and the placeholder as its first option when native prop is true", () => {
    const placeholder = "Choose an item";
    const groupLabel = "Cities";
    const groupData: (SelectGroupItem | SelectItem)[] = [
      { label: "Item 1", value: "i1" },
      { groupLabel, groupKey: "cities", items: [{ label: "Ankara", value: "06" }, { value: "35" }] },
    ];
    const { container } = render(<Select data={groupData} native placeholder={placeholder} />);
    const options = screen.queryAllByRole("option");
    expect(options.map(option => [option.textContent, option.getAttribute("value")])).toEqual([
      [placeholder, ""],
      ["Item 1", "i1"],
      ["Ankara", "06"],
      ["35", "35"],
    ]);

    const optgroup = container.querySelector("optgroup")!;
    expect(optgroup).toHaveAttribute("label", groupLabel);
    expect(within(optgroup).queryAllByRole("option")).toHaveLength(2);
  });

  it("should preselect the item that matches the given value when native prop is true", () => {
    const { container } = render(<Select data={data} native value="i2" />);
    expect(screen.queryByRole("combobox")).toHaveValue("i2");
    expect(container.querySelector("input")).toHaveValue("Item 2");

    cleanup();

    render(<Select data={data} native value="i3" />);
    expect(screen.queryByRole("combobox")).toHaveValue("");
  });

  it("should fire onChange event with the selected item when an option of the native select is selected", async () => {
    const handleChange = jest.fn();
    const { container } = render(<Select data={data} native onChange={handleChange} />);
    await userEvent.setup().selectOptions(screen.queryByRole("combobox")!, "i1");
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith({ label: "Item 1", value: "i1" });
    expect(screen.queryByRole("combobox")).toHaveValue("i1");
    expect(container.querySelector("input")).toHaveValue("Item 1");
  });

  it("should deselect the option when the placeholder option of the native select is selected", async () => {
    const handleChange = jest.fn();
    const { container } = render(<Select data={data} native value="i1" onChange={handleChange} />);
    await userEvent.setup().selectOptions(screen.queryByRole("combobox")!, "");
    expect(handleChange).toHaveBeenCalledWith(undefined);
    expect(screen.queryByRole("combobox")).toHaveValue("");
    expect(container.querySelector("input")).toHaveValue("");
  });

  it.each([["disabled"], ["loading"]])(
    "should disable the native select and leave the tab order when native and %s props are true",
    async mode => {
      const { container } = render(<Select data={data} native {...{ [mode]: true }} />);
      expect(container.firstElementChild).toHaveClass("disabled");
      expect(screen.queryByRole("combobox")).toBeDisabled();

      await userEvent.setup().tab();
      expect(document.body).toHaveFocus();
    },
  );

  it("should keep the native select in the tab order and ignore its changes when native and readOnly props are true", async () => {
    const handleChange = jest.fn();
    const { container } = render(<Select data={data} native readOnly onChange={handleChange} />);
    const combobox = screen.queryByRole("combobox")!;
    expect(container.firstElementChild).toHaveClass("readOnly");
    expect(combobox).toHaveAttribute("aria-readonly", "true");
    expect(combobox).not.toBeDisabled();

    await userEvent.setup().tab();
    expect(combobox).toHaveFocus();

    fireEvent.change(combobox, { target: { value: "i1" } });
    expect(handleChange).not.toHaveBeenCalled();
    expect(combobox).toHaveValue("");
  });

  it("should send the item selected in the native select to the form and clear it when the form is cleared", async () => {
    const handleSubmit = jest.fn();
    const user = userEvent.setup();
    render(
      <Form onSubmit={handleSubmit} enableClearButton>
        <Form.Field name="select" validations={[Validations.Required]}>
          <Select data={data} native />
        </Form.Field>
      </Form>,
    );
    const combobox = screen.queryByRole("combobox")!;

    await user.selectOptions(combobox, "i2");
    await user.click(screen.getByText(t("g.submit")));
    expect(handleSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ isValid: true, values: { select: { label: "Item 2", value: "i2" } } }),
      expect.anything(),
    );

    await user.click(screen.getByText(t("g.clear")));
    expect(combobox).toHaveValue("");
  });

  it("should ignore filterable prop when native prop is true", () => {
    const { container } = render(<Select data={data} native filterable value="i1" />);
    const input = container.querySelector("input");
    expect(input).toHaveAttribute("readonly");
    expect(input).toHaveValue("Item 1");
  });

  it("should select a single item but send the value as an array on a desktop when native and multiple props are true", async () => {
    mockPointer(false);
    const handleChange = jest.fn();
    const user = userEvent.setup();
    const { container } = render(<Select data={data} native multiple value={["i1"]} onChange={handleChange} />);
    const combobox = screen.queryByRole("combobox")!;
    const input = container.querySelector("input");
    expect(combobox).not.toHaveAttribute("multiple");
    expect(combobox).toHaveValue("i1");

    await user.selectOptions(combobox, "i2");
    expect(handleChange).toHaveBeenLastCalledWith([{ label: "Item 2", value: "i2" }]);
    expect(input).toHaveValue("Item 2");

    await user.selectOptions(combobox, "");
    expect(handleChange).toHaveBeenLastCalledWith([]);
    expect(input).toHaveValue("");
  });

  it("should send an array to the form and clear it to an empty array on a desktop when native and multiple props are true", async () => {
    mockPointer(false);
    const handleSubmit = jest.fn();
    const user = userEvent.setup();
    render(
      <Form onSubmit={handleSubmit} enableClearButton>
        <Form.Field name="select">
          <Select data={data} native multiple />
        </Form.Field>
      </Form>,
    );

    await user.selectOptions(screen.queryByRole("combobox")!, "i2");
    await user.click(screen.getByText(t("g.submit")));
    expect(handleSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ values: { select: [{ label: "Item 2", value: "i2" }] } }),
      expect.anything(),
    );

    await user.click(screen.getByText(t("g.clear")));
    await user.click(screen.getByText(t("g.submit")));
    expect(handleSubmit).toHaveBeenLastCalledWith(expect.objectContaining({ values: { select: [] } }), expect.anything());
  });

  it("should select several items in the native select without the placeholder option on a touch screen when native and multiple props are true", async () => {
    mockPointer(true);
    const handleChange = jest.fn();
    const user = userEvent.setup();
    const threeItems = [...data, { label: "Item 3", value: "i3" }];
    const { container } = render(<Select data={threeItems} native multiple value={["i3"]} onChange={handleChange} />);
    const combobox = screen.queryByRole("listbox")!;
    const input = container.querySelector("input");
    expect(combobox).toHaveAttribute("multiple");
    expect(screen.queryAllByRole("option").map(option => option.getAttribute("value"))).toEqual(["i1", "i2", "i3"]);
    expect(combobox).toHaveValue(["i3"]);

    await user.selectOptions(combobox, "i1");
    expect(handleChange).toHaveBeenLastCalledWith([
      { label: "Item 1", value: "i1" },
      { label: "Item 3", value: "i3" },
    ]);
    expect(input).toHaveValue("Item 1, Item 3");

    await user.deselectOptions(combobox, "i3");
    expect(handleChange).toHaveBeenLastCalledWith([{ label: "Item 1", value: "i1" }]);
    expect(combobox).toHaveValue(["i1"]);
    expect(input).toHaveValue("Item 1");
  });
});
