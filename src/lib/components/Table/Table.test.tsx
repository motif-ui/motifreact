import "@testing-library/jest-dom";
import { render, screen, waitFor, within } from "@testing-library/react";
import Table from "@/components/Table/Table";
import { ReactNode } from "react";
import { userEvent } from "@testing-library/user-event";
import { ColumnCustomFilter, RowColor, TableProps } from "@/components/Table/types";
import useServerTable from "@/components/Table/hooks/useServerTable";
import { Fetcher, UseServerTableOptions } from "@/components/Table/hooks/types";
import { t, expectToThrow, runSnapshotDefaultsAndStandardPropsTest } from "./../../../utils/testUtils";
import { StandardPropsWithRef } from "./../../../lib/types";
import MotifProvider from "../../motif/context/MotifProvider";
import InputText from "@/components/InputText";

describe("Table", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    delete (global as { fetch?: typeof fetch }).fetch;
  });

  const cols = [{ title: "Test Title", dataKey: "testData", sorting: {} }];
  const data = [{ testData: "M Test" }, { testData: "A Test" }, { testData: "Z Test" }];
  const renderExt = (ui: ReactNode) => {
    const result = render(ui);
    const { getByTestId, getAllByTestId, queryByTestId, getByRole, container } = result;
    const getTableContainer = () => getByRole("table").parentElement as HTMLDivElement;
    const getFilterableTableInput = () =>
      (getByTestId("TableHead").firstElementChild as HTMLTableRowElement).querySelector("input") as HTMLInputElement;
    const getCheckboxes = () => getAllByTestId("checkbox") as HTMLDivElement[];
    const getSelectAllCheckbox = () => getCheckboxes()[0].firstElementChild as HTMLInputElement;
    const getPaginationBar = () => queryByTestId("pagination") as HTMLDivElement;
    const getSortButton = () => container.querySelector(".thContent button")!;
    const getTableBody = () => getByTestId("TableBody") as HTMLDivElement;
    const getFirstRow = () => getTableBody().firstElementChild as HTMLTableRowElement;
    const getCountText = () => getByTestId("FooterForNumbers").firstElementChild as HTMLDivElement;
    const getHeaderCells = () => within(getByTestId("TableHead").firstElementChild as HTMLTableRowElement).getAllByRole("columnheader");
    const getFilterCells = () => (getByTestId("TableHead").lastElementChild as HTMLTableRowElement).querySelectorAll("th");
    const getColumnFilterInputs = () =>
      Array.from((getByTestId("TableHead").lastElementChild as HTMLTableRowElement).querySelectorAll("input"));
    const getBodyCells = () => within(getFirstRow()).getAllByRole("cell");
    const getFooterCells = () => within(getByTestId("TableFooter").firstElementChild as HTMLTableRowElement).getAllByRole("columnheader");
    const getCustomFilterButton = () => within(getHeaderCells()[0]).getByRole("button");

    return {
      ...result,
      getFilterableTableInput,
      getSortButton,
      getSelectAllCheckbox,
      getCheckboxes,
      getPaginationBar,
      getFirstRow,
      getCountText,
      getTableBody,
      getTableContainer,
      getHeaderCells,
      getFilterCells,
      getColumnFilterInputs,
      getBodyCells,
      getFooterCells,
      getCustomFilterButton,
    };
  };

  const jsonResponse = (body: unknown, opts: { ok?: boolean; status?: number; headers?: Record<string, string> } = {}) =>
    ({
      ok: opts.ok ?? true,
      status: opts.status ?? 200,
      url: "mock://test",
      headers: { get: (key: string) => opts.headers?.[key] ?? null },
      json: () => Promise.resolve(body),
    }) as Response;

  const ServerTable = ({
    options,
    fetcher,
    ...tableProps
  }: { options?: UseServerTableOptions; fetcher?: Fetcher<object> } & Omit<TableProps, "data">) => {
    const serverTable = useServerTable(options, fetcher);
    return <Table {...tableProps} {...serverTable} />;
  };

  const createCustomFilter = (overrides?: Partial<ColumnCustomFilter>) => ({
    fields: [{ name: "query", input: <InputText /> }],
    match: (cellData: string, { query }: { query: string }) => cellData.startsWith(query),
    ...overrides,
  });
  const getCustomFilterCols = (customFilter: ColumnCustomFilter) => [{ title: "Test Title", dataKey: "testData", customFilter }];
  const getCustomFilterInput = () => within(screen.getByTestId("popover")).getByRole("textbox");
  const clickInCustomFilterPopup = async (label: string) => {
    await userEvent.click(within(screen.getByTestId("popover")).getByText(label));
    await waitFor(() => expect(screen.queryByTestId("popover")).not.toBeInTheDocument());
  };
  const applyCustomFilter = async (filterButton: Element, query: string) => {
    await userEvent.click(filterButton);
    await userEvent.clear(getCustomFilterInput());
    query && (await userEvent.type(getCustomFilterInput(), query));
    await clickInCustomFilterPopup(t("g.submit"));
  };
  const clearCustomFilter = async (filterButton: Element) => {
    await userEvent.click(filterButton);
    await clickInCustomFilterPopup(t("g.clear"));
  };

  runSnapshotDefaultsAndStandardPropsTest(
    (props: StandardPropsWithRef<HTMLDivElement>) => renderExt(<Table columns={cols} data={data} {...props} />),
    {
      assertDefaults: ({ rerender, getTableContainer }) => {
        expect(getTableContainer()).toHaveClass("cellBorders");
        rerender(<Table key="empty" columns={cols} data={[]} />);
        expect(screen.getByText("No data")).toBeInTheDocument();
      },
    },
  );

  it("should not change selected rows when it is filtered or filtered text is removed", async () => {
    const { getFilterableTableInput, getSelectAllCheckbox } = renderExt(
      <Table columns={cols} data={data} filterableTable selectable selectionKey="testData" />,
    );
    const filterInput = getFilterableTableInput();
    const firstCheckbox = getSelectAllCheckbox();
    await userEvent.click(firstCheckbox);
    await userEvent.type(filterInput, data[0].testData);
    expect(firstCheckbox).toBeChecked();
    await userEvent.clear(filterInput);
    expect(firstCheckbox).toBeChecked();
  });

  it("should filter data based on partial text match", async () => {
    const { getFilterableTableInput, getFirstRow } = renderExt(
      <Table columns={cols} data={data} filterableTable selectable selectionKey="testData" />,
    );
    await userEvent.type(getFilterableTableInput(), data[2].testData.slice(0, 1));
    expect(within(getFirstRow()).getByText(data[2].testData)).toBeInTheDocument();
  });

  it("should show no data message when filter input does not match any row", async () => {
    const { getFilterableTableInput, getFirstRow } = renderExt(
      <Table columns={cols} data={data} filterableTable selectable selectionKey="testData" />,
    );
    const filterInput = getFilterableTableInput();
    await userEvent.type(filterInput, data[2].testData.slice(0, 1));
    expect(within(getFirstRow()).getByText(data[2].testData)).toBeInTheDocument();
    await userEvent.type(filterInput, data[2].testData.slice(0, 1) + "aa");
    expect(screen.getByText("No data")).toBeInTheDocument();
  });

  it("should not change the sorted order of the rows when data is filtered ", async () => {
    const data = [{ testData: "M Test" }, { testData: "A Test" }, { testData: "M Test Same" }, { testData: "N Test" }];
    const { getFilterableTableInput, getSortButton, getFirstRow, getTableBody } = renderExt(
      <Table columns={cols} data={data} filterableTable />,
    );
    const filterInput = getFilterableTableInput();
    await userEvent.click(getSortButton());
    await userEvent.type(filterInput, data[0].testData);
    expect(within(getFirstRow()).getByText(data[0].testData)).toBeInTheDocument();
    expect(within(getTableBody().children[1] as HTMLTableRowElement).getByText(data[2].testData)).toBeInTheDocument();
    await userEvent.clear(filterInput);
    expect(within(getFirstRow()).getByText(data[1].testData)).toBeInTheDocument();
  });

  it("should not change the selections when the data is filtered ", async () => {
    const { getFilterableTableInput, getSelectAllCheckbox } = renderExt(
      <Table columns={cols} data={data} filterableTable selectable selectionKey="testData" />,
    );
    const filterInput = getFilterableTableInput();
    const firstCheckbox = getSelectAllCheckbox();
    await userEvent.click(firstCheckbox);
    await userEvent.type(filterInput, data[0].testData);
    expect(firstCheckbox).toBeChecked();
    await userEvent.clear(filterInput);
    expect(firstCheckbox).toBeChecked();
  });

  it("should return to page 1 when pagination is enabled and filtering is applied in any page", async () => {
    const data = [
      { testData: "M Test" },
      { testData: "A Test" },
      { testData: "Z Test" },
      { testData: "A Test same" },
      { testData: "M Test same" },
      { testData: "Z Test same" },
    ];
    const { getFilterableTableInput, getByText, getPaginationBar } = renderExt(
      <Table
        columns={cols}
        data={data}
        filterableTable
        pagination={{
          rowsPerPage: 2,
        }}
      />,
    );
    const paginationBar = getPaginationBar();
    await userEvent.click(within(paginationBar).getByText("2"));
    expect(within(paginationBar).getByText("2")).toHaveClass("active");
    expect(getByText(data[2].testData)).toBeInTheDocument();
    const filterInput = getFilterableTableInput();
    await userEvent.type(filterInput, "same");
    expect(within(getPaginationBar()).getByText("1")).toHaveClass("active");
  });

  it("should return to page 1 when data is sorted", async () => {
    const { getByText, getPaginationBar, getSortButton } = renderExt(
      <Table
        columns={cols}
        data={data}
        pagination={{
          rowsPerPage: 2,
        }}
      />,
    );
    const paginationBar = getPaginationBar();
    await userEvent.click(within(paginationBar).getByText("2"));
    expect(within(paginationBar).getByText("2")).toHaveClass("active");
    expect(getByText(data[2].testData)).toBeInTheDocument();
    await userEvent.click(getSortButton());
    expect(getByText(data[0].testData)).toBeInTheDocument();
    expect(within(getPaginationBar()).getByText("1")).toHaveClass("active");
  });

  it("should render the data without using reflectDataChanges prop when the data transforms to a valid value from undefined or empty, one-time", () => {
    const { rerender } = renderExt(<Table columns={cols} />);
    expect(screen.queryByText(data[0].testData)).not.toBeInTheDocument();

    rerender(<Table columns={cols} data={[]} />);
    expect(screen.queryByText(data[0].testData)).not.toBeInTheDocument();

    rerender(<Table columns={cols} data={data} />);
    expect(screen.queryByText(data[0].testData)).toBeInTheDocument();
  });

  it("should reflect the changes in the data prop to UI when reflectDataChanges is true", () => {
    const cols = [{ title: "My Title", dataKey: "myData" }];
    const { rerender } = render(<Table columns={cols} data={[{ myData: "My Data" }]} />);
    expect(screen.queryByText("My Data")).toBeInTheDocument();

    rerender(<Table columns={cols} data={[{ myData: "Data should not reflect" }]} />);
    expect(screen.queryByText("Data should not reflect")).not.toBeInTheDocument();

    rerender(<Table columns={cols} data={[{ myData: "My New Data" }]} reflectDataChanges />);
    expect(screen.queryByText("My New Data")).toBeInTheDocument();
  });

  it("should select the rows whose selectionKey value is listed in defaultSelectedIds", () => {
    const cols = [{ title: "My Title", dataKey: "myData" }];
    const data = [
      { id: 1, myData: "Data Row 1" },
      { id: 2, myData: "Data Row 2" },
    ];

    render(<Table columns={cols} data={data} selectable selectionKey="id" defaultSelectedIds={[2]} />);

    const selections = screen.queryAllByTestId("checkbox");

    expect(selections[1].parentElement?.parentElement).not.toHaveClass("selected");
    expect(selections[2].parentElement?.parentElement).toHaveClass("selected");
  });

  it("should throw an error when selectable is true but selectionKey is not given", () => {
    expectToThrow(() => render(<Table columns={cols} data={data} selectable />), "selectionKey is required when selectable is true");
  });

  it("should color the rows based on the function given in the rowColorCallback prop", () => {
    render(
      <Table
        columns={[{ title: "Age", dataKey: "age" }]}
        data={[{ age: 45 }, { age: 55 }, { age: 32 }]}
        rowColorCallback={rowData => (rowData.age > 40 ? "danger" : undefined)}
      />,
    );

    const numberOfRowsInDanger = screen.getAllByRole("row").filter(r => r.className.includes("danger")).length;
    expect(numberOfRowsInDanger).toBe(2);
  });

  it("should render correct row class for each RowColor variant", () => {
    const rowColors: RowColor[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];
    const { getTableBody, rerender } = renderExt(
      <Table columns={[{ title: "Age", dataKey: "age" }]} data={[{ age: 45 }]} rowColorCallback={() => "primary"} />,
    );

    rowColors.forEach(color => {
      rerender(<Table columns={[{ title: "Age", dataKey: "age" }]} data={[{ age: 45 }]} rowColorCallback={() => color} />);
      expect(getTableBody().firstElementChild).toHaveClass(color);
    });
  });

  it("should update the table when new data is provided (data1 -> data2)", () => {
    const { rerender } = render(<Table columns={cols} data={[{ testData: "Data 1" }]} reflectDataChanges />);
    expect(screen.getByText("Data 1")).toBeInTheDocument();

    rerender(<Table columns={cols} data={[{ testData: "Data 2" }]} reflectDataChanges />);
    expect(screen.queryByText("Data 1")).not.toBeInTheDocument();
    expect(screen.getByText("Data 2")).toBeInTheDocument();
  });

  it("should preserve selected rows across pages", async () => {
    const data = Array.from({ length: 10 }, (_, i) => ({ myData: `Row ${i}` }));
    const { getPaginationBar, getSelectAllCheckbox } = renderExt(
      <Table columns={cols} data={data} pagination={{ rowsPerPage: 5 }} selectable selectionKey="myData" />,
    );

    await userEvent.click(getSelectAllCheckbox());
    await userEvent.click(within(getPaginationBar()).getByText("2"));
    await userEvent.click(within(getPaginationBar()).getByText("1"));

    expect(getSelectAllCheckbox()).toBeChecked();
  });

  it("should show the cumulative selected count across pages in the footer, not just the current page's", async () => {
    const data = Array.from({ length: 10 }, (_, i) => ({ myData: `Row ${i}` }));
    const { getPaginationBar, getSelectAllCheckbox, getCountText } = renderExt(
      <Table columns={cols} data={data} pagination={{ rowsPerPage: 5 }} selectable selectionKey="myData" />,
    );

    await userEvent.click(getSelectAllCheckbox());
    expect(getCountText()).toHaveTextContent(t("table.selectedRecords", { selected: 5 }));

    await userEvent.click(within(getPaginationBar()).getByText("2"));
    await userEvent.click(getSelectAllCheckbox());
    expect(getCountText()).toHaveTextContent(t("table.selectedRecords", { selected: 10 }));
  });

  it("should show default and custom no data message when data is empty", () => {
    const { rerender } = render(<Table columns={cols} data={[]} />);
    expect(screen.getByText("No data")).toBeInTheDocument();

    rerender(<Table columns={cols} data={[]} emptyMessage={<strong data-message="test">Custom No Data</strong>} />);
    expect(screen.getByText("Custom No Data")).toHaveAttribute("data-message", "test");
  });

  it("should show total number of data only when data is not empty", () => {
    const { rerender, getCountText } = renderExt(<Table columns={cols} data={data} />);
    expect(getCountText()).toBeInTheDocument();
    rerender(<Table columns={cols} data={[]} reflectDataChanges />);
    expect(getCountText()).not.toBeInTheDocument();
  });

  it("should update selected row count text when checkbox selection changes", async () => {
    const { getByText, getCheckboxes, getSelectAllCheckbox, getCountText } = renderExt(
      <Table columns={cols} data={data} selectable selectionKey="testData" />,
    );
    expect(getCountText()).toBeInTheDocument();
    await userEvent.click(getSelectAllCheckbox());
    expect(screen.getByText(t("table.selectedRecords", { selected: 3, count: 3 }))).toBeInTheDocument();
    await userEvent.click(getCheckboxes()[1].firstElementChild as HTMLInputElement);
    expect(getByText(t("table.selectedRecords", { selected: 2, count: 3 }))).toBeInTheDocument();
  });

  it("should render the row count section when there is data and then it is filtered to show none", async () => {
    const { getFilterableTableInput, getByText, getCountText } = renderExt(<Table columns={cols} data={data} filterableTable />);
    await userEvent.type(getFilterableTableInput(), "keywordWhichDoesNotExist");
    expect(getByText("No data")).toBeInTheDocument();
    expect(getCountText()).toBeInTheDocument();
  });

  it("should not modify the selections when page is changed", async () => {
    const { getPaginationBar, getCheckboxes, getFirstRow } = renderExt(
      <Table
        columns={cols}
        data={data}
        selectable
        selectionKey="testData"
        filterableTable
        pagination={{
          rowsPerPage: 2,
        }}
      />,
    );
    await userEvent.click(getCheckboxes()[1].firstElementChild as HTMLInputElement);
    await userEvent.click(within(getPaginationBar()).getByText("2"));
    await userEvent.click(within(getPaginationBar()).getByText("1"));
    expect(getCheckboxes()[1].firstElementChild).toBeChecked();
    expect(within(getFirstRow()).getByText(data[0].testData)).toBeInTheDocument();
    await userEvent.click(within(getPaginationBar()).getByText("2"));
    expect(getCheckboxes()[1].firstElementChild).not.toBeChecked();
    expect(within(getFirstRow()).getByText(data[2].testData)).toBeInTheDocument();
  });

  it("should apply the borders to the elements given in the border prop", () => {
    const { getTableContainer, rerender } = renderExt(<Table columns={cols} data={data} border="cellBorders" />);
    expect(getTableContainer()).toHaveClass("cellBorders");

    rerender(<Table columns={cols} data={data} border="rowBorders" />);
    expect(getTableContainer()).toHaveClass("rowBorders");
  });

  it("should render fixed row numbers in the first column before the data, with the header of '#', regardless of the data, sorting or filtering when showFixedRowNumbers is true", async () => {
    const { getFirstRow, getSortButton, getByTestId, getColumnFilterInputs } = renderExt(
      <Table columns={[{ title: "Test Title", dataKey: "testData", sorting: {}, filter: true }]} data={data} showFixedRowNumbers />,
    );
    expect(within(getByTestId("TableHead").firstElementChild as HTMLDivElement).getByText("#")).toBeInTheDocument();
    expect(within(getFirstRow()).getByText("1")).toBeInTheDocument();
    expect(within(getFirstRow()).getByText("M Test")).toBeInTheDocument();

    await userEvent.click(getSortButton());
    expect(within(getFirstRow()).getByText("1")).toBeInTheDocument();
    expect(within(getFirstRow()).getByText("A Test")).toBeInTheDocument();

    await userEvent.type(getColumnFilterInputs()[0], "Z");
    expect(within(getFirstRow()).getByText("1")).toBeInTheDocument();
    expect(within(getFirstRow()).getByText("Z Test")).toBeInTheDocument();
  });

  it("should generate and show row numbers for each row of the data, which sticks to the row data when columns has an item with the dataKey of reserved keyword: '#'", async () => {
    const columnsForDataRowNumber = [
      { title: "Seq", dataKey: "#" },
      { title: "Test Title", dataKey: "testData", sorting: {}, filter: true },
    ];

    const { getFirstRow, getSortButton, getByTestId, getColumnFilterInputs } = renderExt(
      <Table columns={columnsForDataRowNumber} data={data} />,
    );
    expect(within(getByTestId("TableHead").firstElementChild as HTMLDivElement).getByText("Seq")).toBeInTheDocument();
    expect(within(getFirstRow()).getByText("1")).toBeInTheDocument();
    expect(within(getFirstRow()).getByText("M Test")).toBeInTheDocument();

    await userEvent.click(getSortButton());
    expect(within(getFirstRow()).getByText("2")).toBeInTheDocument();
    expect(within(getFirstRow()).getByText("A Test")).toBeInTheDocument();

    await userEvent.type(getColumnFilterInputs()[0], "Z");
    expect(within(getFirstRow()).getByText("3")).toBeInTheDocument();
    expect(within(getFirstRow()).getByText("Z Test")).toBeInTheDocument();
  });

  it("should distribute columns evenly when distributeColsEvenly prop is true", () => {
    const cols = [
      { title: "My Title", dataKey: "myData" },
      { title: "Another Title", dataKey: "anotherData" },
    ];
    const data = [{ myData: "Data 1", anotherData: "Data 2" }];
    const { getTableContainer, getFirstRow } = renderExt(<Table columns={cols} data={data} distributeColsEvenly />);
    expect(getTableContainer()).toHaveClass("distributeColsEvenly");
    const firstRowCells = within(getFirstRow()).getAllByRole("cell");
    expect(firstRowCells[0].style.width).toBe(firstRowCells[1].style.width);
  });

  it("should not show total records message when hideTotalRecords prop is true", () => {
    const { getCountText, rerender } = renderExt(<Table columns={cols} data={data} />);
    expect(getCountText()).toBeInTheDocument();
    rerender(<Table columns={cols} data={data} hideTotalRecords />);
    expect(getCountText()).not.toBeInTheDocument();
  });

  it("should show only skeleton but no data when loading prop is true", () => {
    const { getFirstRow, getByTestId } = renderExt(<Table columns={cols} data={data} loading />);
    expect(getFirstRow()).toHaveClass("loading");
    expect(getByTestId("Skeleton")).toBeInTheDocument();
  });

  it("should stripe rows when striped prop is true", () => {
    const { getTableBody } = renderExt(<Table columns={cols} data={data} striped />);
    const rows = Array.from(getTableBody().children) as HTMLTableRowElement[];
    expect(rows[0]).not.toHaveClass("stripedRow");
    expect(rows[1]).toHaveClass("stripedRow");
    expect(rows[2]).not.toHaveClass("stripedRow");
  });

  it("should make the rows hoverable when hoverable prop is true", () => {
    const { getTableBody } = renderExt(<Table columns={cols} data={data} hoverable />);
    expect(getTableBody()).toHaveClass("hoverable");
  });

  it("should show custom footer given in the footer prop", () => {
    const customFooter = <div>Custom Footer</div>;
    const { getByTestId } = renderExt(<Table columns={cols} data={data} footer={() => customFooter} />);
    expect(within(getByTestId("TableFooter")).getByText("Custom Footer")).toBeInTheDocument();
  });

  it("should render the given footer in 'solid' background type by default", () => {
    const customFooter = <div>Custom Footer</div>;
    const { getByTestId } = renderExt(<Table columns={cols} data={data} footer={() => customFooter} />);
    expect(getByTestId("TableFooter")).toHaveClass("solid");
  });

  it("should show custom header given in the header prop", () => {
    const customHeader = <div>Custom Header</div>;
    const { getTableContainer, getByTestId } = renderExt(<Table columns={cols} data={data} header={customHeader} />);
    expect(getByTestId("TableHead")).toHaveClass("solid");
    expect(within(getTableContainer()).getByText("Custom Header")).toBeInTheDocument();
  });

  it("should render the given header in 'solid' background type by default", () => {
    const customHeader = <div>Custom Header</div>;
    const { getByTestId } = renderExt(<Table columns={cols} data={data} header={customHeader} />);
    expect(getByTestId("TableHead")).toHaveClass("solid");
  });

  it("should render title when title prop is provided", () => {
    const { getByText } = renderExt(<Table columns={cols} data={data} title="Table Title" />);
    const titleElement = getByText("Table Title");
    expect(titleElement).toBeInTheDocument();
    expect(titleElement.parentElement).toHaveClass("titleSection");
  });

  it("should render subtitle when subtitle prop is provided", () => {
    const { getByText } = renderExt(<Table columns={cols} data={data} subtitle="Table Subtitle" />);
    const subtitleElement = getByText("Table Subtitle");
    expect(subtitleElement).toBeInTheDocument();
    expect(subtitleElement.parentElement).toHaveClass("titleSection");
  });

  it("should fire onSelectionChange callback when a row is selected", async () => {
    const onSelectionChange = jest.fn();
    const { getSelectAllCheckbox } = renderExt(
      <Table columns={cols} data={data} selectable selectionKey="testData" onSelectionChange={onSelectionChange} />,
    );
    await userEvent.click(getSelectAllCheckbox());
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    await userEvent.click(getSelectAllCheckbox());
    expect(onSelectionChange).toHaveBeenCalledTimes(2);
  });

  it("should allow applying a custom sort function given in the sorting prop", async () => {
    const data = [{ name: "Mehmet" }, { name: "Salih" }, { name: "Necmi" }, { name: "Zehranur" }];
    const { getFirstRow, getSortButton } = renderExt(
      <Table
        data={data}
        columns={[
          {
            title: "Name",
            dataKey: "name",
            sorting: {
              customSort: (a, b) => (typeof a === "string" && typeof b === "string" ? a.at(-1)!.localeCompare(b.at(-1)!) : 0),
            },
          },
        ]}
      />,
    );
    expect(within(getFirstRow()).getByText(data[0].name)).toBeInTheDocument();
    await userEvent.click(getSortButton());
    expect(within(getFirstRow()).getByText(data[1].name)).toBeInTheDocument();
  });

  it("should render custom cell content given in the render prop", () => {
    const data = [{ name: "Name 1" }, { name: "Name 2" }];
    const { getFirstRow } = renderExt(
      <Table
        columns={[
          {
            title: "Name",
            dataKey: "name",
            render: text => <button>{(text as string) + " test"}</button>,
          },
        ]}
        data={data}
      />,
    );
    const firstRowCells = within(getFirstRow()).getAllByRole("cell");
    expect(within(firstRowCells[0]).getByRole("button")).toHaveTextContent(`Name 1 test`);
  });

  it("should apply correct variants for all headerColsBackground values", () => {
    const backgroundVariants = ["opposite", "transparent", "solid"] as const;
    const { getByTestId, rerender } = renderExt(<Table columns={cols} data={data} />);

    backgroundVariants.forEach(variant => {
      rerender(<Table columns={cols} data={data} headerColsBackground={variant} />);
      expect(getByTestId("TableHead")).toHaveClass(variant);
    });
  });

  it("should apply correct variants for all footerColsBackground values", () => {
    const backgroundVariants = ["opposite", "transparent", "solid"] as const;
    const footer = () => <div>Custom Footer</div>;
    const { getByTestId, rerender } = renderExt(<Table columns={cols} data={data} footer={footer} />);

    backgroundVariants.forEach(variant => {
      rerender(<Table columns={cols} data={data} footer={footer} footerColsBackground={variant} />);
      expect(getByTestId("TableFooter")).toHaveClass(variant);
    });
  });

  it("should render footer values correctly for sum, avg and custom render types", () => {
    const data = [
      { name: "Name 1", surname: "Surname 1", age: 30, city: "Istanbul", price: 100 },
      { name: "Name 2", surname: "Surname 2", age: 30, city: "Ankara", price: 200 },
    ];

    const { getByText } = renderExt(
      <Table
        data={data}
        columns={[
          {
            title: "Name",
            dataKey: "name",
            footer: { render: () => "Custom Footer" },
          },
          { title: "Surname", dataKey: "surname" },
          {
            title: "Age",
            dataKey: "age",
            footer: {
              type: "avg",
              title: "Average Age",
              render: avg => <button>🔢 {avg as string}</button>,
            },
          },
          { title: "City", dataKey: "city" },
          {
            title: "Price",
            dataKey: "price",
            footer: {
              type: "sum",
              title: "Total Price",
            },
          },
        ]}
      />,
    );
    expect(getByText("Custom Footer")).toBeInTheDocument();
    const avg = (60 / 2).toFixed(2);
    expect(getByText(`🔢 ${avg}`)).toBeInTheDocument();
    const sum = 100 + 200;
    expect(getByText(sum.toString())).toBeInTheDocument();
    expect(getByText("Average Age")).toBeInTheDocument();
    expect(getByText("Total Price")).toBeInTheDocument();
  });

  it("should only filter string-searchable data (primitive values or text from render output)", async () => {
    const data = [
      { searchable: "Visible String", nonSearchable: { nested: "Hidden Value" } },
      { searchable: "Another String", nonSearchable: { nested: "Another Hidden" } },
    ];

    const columns = [
      { title: "Searchable", dataKey: "searchable" },
      {
        title: "Non-Searchable",
        dataKey: "nonSearchable",
        render: (val: { nested: string }) => <span>{val.nested}</span>,
      },
    ];

    const { getFilterableTableInput, queryByText } = renderExt(<Table columns={columns} data={data} filterableTable />);
    const filterInput = getFilterableTableInput();

    await userEvent.type(filterInput, "Another");
    expect(queryByText("Another String")).toBeInTheDocument();
    expect(queryByText("Another Hidden")).toBeInTheDocument();

    await userEvent.clear(filterInput);
    await userEvent.type(filterInput, "Hidden Value");
    expect(queryByText("Hidden Value")).toBeInTheDocument();

    await userEvent.clear(filterInput);
    await userEvent.type(filterInput, "keywordWhichDoesNotExist");
    expect(screen.getByText("No data")).toBeInTheDocument();
  });

  it("should filter data based on primitive string values in the corresponding data[dataKey]", async () => {
    const data = [
      { searchable: "Visible String", nonSearchable: { nested: "Hidden Value" } },
      { searchable: "Another String", nonSearchable: { nested: "Another Hidden" } },
    ];

    const columns = [
      { title: "Searchable", dataKey: "searchable" },
      {
        title: "Non-Searchable",
        dataKey: "nonSearchable",
        render: (val: { nested: string }) => <span>{val.nested}</span>,
      },
    ];
    const { getFilterableTableInput, queryByText } = renderExt(<Table columns={columns} data={data} filterableTable />);
    await userEvent.type(getFilterableTableInput(), "Another");
    expect(queryByText("Another String")).toBeInTheDocument();
    expect(queryByText("Visible String")).not.toBeInTheDocument();
  });

  it("should filter data based on rendered output when custom render function is provided", async () => {
    const data = [
      { searchable: "Visible String", nonSearchable: { nested: "Hidden Value" } },
      { searchable: "Another String", nonSearchable: { nested: "Another Hidden" } },
    ];

    const columns = [
      { title: "Searchable", dataKey: "searchable" },
      {
        title: "Non-Searchable",
        dataKey: "nonSearchable",
        render: (val: { nested: string }) => <span>{val.nested}</span>,
      },
    ];
    const { getFilterableTableInput, queryByText } = renderExt(<Table columns={columns} data={data} filterableTable />);
    await userEvent.type(getFilterableTableInput(), "Hidden Value");
    expect(queryByText("Hidden Value")).toBeInTheDocument();
    expect(queryByText("Another Hidden")).not.toBeInTheDocument();
  });

  it("should open the custom filter popup on the filter button click, filter the rows by match on apply and restore them on clear", async () => {
    const onChange = jest.fn();
    const { getCustomFilterButton, getTableBody, getFirstRow } = renderExt(
      <Table columns={getCustomFilterCols(createCustomFilter({ onChange }))} data={data} />,
    );

    await applyCustomFilter(getCustomFilterButton(), "Z");
    expect(getTableBody().children).toHaveLength(1);
    expect(within(getFirstRow()).getByText(data[2].testData)).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith({ query: "Z" });

    await clearCustomFilter(getCustomFilterButton());
    expect(getTableBody().children).toHaveLength(data.length);
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it("should apply only the filled custom filter fields", async () => {
    const onChange = jest.fn();
    const fields = [
      { name: "query", input: <InputText /> },
      { name: "other", input: <InputText /> },
    ];
    const { getCustomFilterButton } = renderExt(
      <Table columns={getCustomFilterCols(createCustomFilter({ fields, onChange }))} data={data} />,
    );

    await userEvent.click(getCustomFilterButton());
    await userEvent.type(within(screen.getByTestId("popover")).getAllByRole("textbox")[0], "Z");
    await clickInCustomFilterPopup(t("g.submit"));
    expect(onChange).toHaveBeenLastCalledWith({ query: "Z" });
  });

  it("should keep only the rows matching every applied custom filter", async () => {
    const multiData = [
      { first: "Z Test", second: "A Test" },
      { first: "Z Test", second: "Z Test" },
      { first: "M Test", second: "Z Test" },
    ];
    const multiCols = [
      { title: "First", dataKey: "first", customFilter: createCustomFilter() },
      { title: "Second", dataKey: "second", customFilter: createCustomFilter() },
    ];
    const { getHeaderCells, getTableBody, getFirstRow } = renderExt(<Table columns={multiCols} data={multiData} />);

    await applyCustomFilter(within(getHeaderCells()[0]).getByRole("button"), "Z");
    await applyCustomFilter(within(getHeaderCells()[1]).getByRole("button"), "Z");
    expect(getTableBody().children).toHaveLength(1);
    expect(within(getFirstRow()).getAllByText(multiData[1].first)).toHaveLength(2);
  });

  it("should remove the custom filter when it is submitted with empty fields", async () => {
    const onChange = jest.fn();
    const { getCustomFilterButton, getTableBody } = renderExt(
      <Table columns={getCustomFilterCols(createCustomFilter({ onChange }))} data={data} />,
    );

    await applyCustomFilter(getCustomFilterButton(), "Z");
    await applyCustomFilter(getCustomFilterButton(), "");
    expect(getTableBody().children).toHaveLength(data.length);
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it("should not filter the rows but still call onChange on apply when the custom filter has no match", async () => {
    const onChange = jest.fn();
    const { getCustomFilterButton, getTableBody } = renderExt(
      <Table columns={getCustomFilterCols(createCustomFilter({ match: undefined, onChange }))} data={data} />,
    );

    await applyCustomFilter(getCustomFilterButton(), "Z");
    expect(getTableBody().children).toHaveLength(data.length);
    expect(onChange).toHaveBeenCalledWith({ query: "Z" });
  });

  it("should fill the custom filter fields with the applied values on reopening", async () => {
    const { getCustomFilterButton } = renderExt(<Table columns={getCustomFilterCols(createCustomFilter())} data={data} />);

    await applyCustomFilter(getCustomFilterButton(), "Z");
    await userEvent.click(getCustomFilterButton());
    expect(getCustomFilterInput()).toHaveValue("Z");
  });

  it("should show the submitButtonLabel on the custom filter submit button", async () => {
    const submitButtonLabel = "Apply";
    const { getCustomFilterButton } = renderExt(
      <Table columns={getCustomFilterCols(createCustomFilter({ submitButtonLabel }))} data={data} />,
    );

    await userEvent.click(getCustomFilterButton());
    expect(within(screen.getByTestId("popover")).getByRole("button", { name: submitButtonLabel })).toHaveAttribute("type", "submit");
  });

  it("should show the custom filter button as active while a value is applied", async () => {
    const { getCustomFilterButton } = renderExt(<Table columns={getCustomFilterCols(createCustomFilter())} data={data} />);
    expect(getCustomFilterButton()).not.toHaveClass("primary");

    await applyCustomFilter(getCustomFilterButton(), "Z");
    expect(getCustomFilterButton()).toHaveClass("primary");

    await clearCustomFilter(getCustomFilterButton());
    expect(getCustomFilterButton()).not.toHaveClass("primary");
  });

  it("should return to page 1 when a custom filter is applied in any page", async () => {
    const data = Array.from({ length: 5 }, (_, i) => ({ testData: `Z Test ${i}` }));
    const { getCustomFilterButton, getPaginationBar } = renderExt(
      <Table columns={getCustomFilterCols(createCustomFilter())} data={data} pagination={{ rowsPerPage: 2 }} />,
    );

    await userEvent.click(within(getPaginationBar()).getByText("2"));
    expect(within(getPaginationBar()).getByText("2")).toHaveClass("active");
    await applyCustomFilter(getCustomFilterButton(), "Z");
    expect(within(getPaginationBar()).getByText("1")).toHaveClass("active");
  });

  it("should render pagination bar in the position given in 'pagination.position' prop", () => {
    const positions = ["left", "center", "right"] as const;
    const { getByTestId, rerender } = renderExt(<Table columns={cols} data={data} pagination={{ rowsPerPage: 2 }} />);
    positions.forEach(position => {
      rerender(<Table columns={cols} data={data} pagination={{ rowsPerPage: 2, position }} />);
      expect(getByTestId("FooterForNumbers")).toHaveClass(`hasPagination-${position}`);
    });
  });

  it("should divide table correctly for rowsPerPage prop", async () => {
    const data = [{ testData: "Row 1" }, { testData: "Row 2" }, { testData: "Row 3" }, { testData: "Row 4" }, { testData: "Row 5" }];
    const { getPaginationBar, getTableBody, getByText } = renderExt(<Table columns={cols} data={data} pagination={{ rowsPerPage: 2 }} />);
    const tableBody = getTableBody();
    const paginationBar = getPaginationBar();

    expect(tableBody.querySelectorAll("tr").length).toBe(2);
    expect(getByText("Row 1")).toBeInTheDocument();
    expect(getByText("Row 2")).toBeInTheDocument();

    await userEvent.click(within(paginationBar).getByText("2"));
    expect(tableBody.querySelectorAll("tr").length).toBe(2);
    expect(getByText("Row 3")).toBeInTheDocument();
    expect(getByText("Row 4")).toBeInTheDocument();

    await userEvent.click(within(paginationBar).getByText("3"));
    expect(tableBody.querySelectorAll("tr").length).toBe(1);
    expect(getByText("Row 5")).toBeInTheDocument();
  });

  it("should display cell value if column dataKey matches data key", () => {
    const matchingData = [{ name: "Test" }];
    const column = [{ title: "Name", dataKey: "name" }];
    const { getTableBody, queryByText } = renderExt(<Table columns={column} data={matchingData} />);

    expect(getTableBody()).toBeInTheDocument();
    expect(queryByText("Test")).toBeInTheDocument();
  });

  it("should display cell empty if column dataKey does not matches data key", () => {
    const nonMatchingData = [{ wrongKey: "Should Not Appear" }];
    const column = [{ title: "Name", dataKey: "name" }];

    const { getTableBody, queryByText } = renderExt(<Table columns={column} data={nonMatchingData} />);

    expect(getTableBody()).toBeInTheDocument();
    expect(queryByText("Should Not Appear")).not.toBeInTheDocument();
  });

  it("should show total records count when data is provided", () => {
    const { getCountText } = renderExt(<Table columns={cols} data={data} />);
    expect(getCountText()).toHaveTextContent(t("table.totalRecords", { total: 3, count: 3 }));
  });

  it("should not change total records count when data is filtered", async () => {
    const { getFilterableTableInput, getCountText } = renderExt(<Table columns={cols} data={data} filterableTable />);
    expect(getCountText()).toHaveTextContent(t("table.totalRecords", { total: 3, count: 3 }));
    await userEvent.type(getFilterableTableInput(), "M Test");
    expect(getCountText()).toHaveTextContent(t("table.totalRecords", { total: 3, count: 3 }));
  });

  it("should sort the rows in ascending order when the related header cell is clicked once", async () => {
    const { getSortButton, getTableBody } = renderExt(<Table columns={cols} data={data} />);
    const ascendingSortedData = [...data].sort((a, b) => a.testData.localeCompare(b.testData));
    await userEvent.click(getSortButton());
    const tableRows = getTableBody().children;
    ascendingSortedData.forEach((rowData, index) => {
      expect(within(tableRows[index] as HTMLTableRowElement).getByText(rowData.testData)).toBeInTheDocument();
    });
  });

  it("should sort the rows in descending order when the related header cell is clicked twice", async () => {
    const { getSortButton, getTableBody } = renderExt(<Table columns={cols} data={data} />);
    const descendingSortedData = [...data].sort((a, b) => b.testData.localeCompare(a.testData));
    await userEvent.click(getSortButton());
    await userEvent.click(getSortButton());
    const tableRows = getTableBody().children;
    descendingSortedData.forEach((rowData, index) => {
      expect(within(tableRows[index] as HTMLTableRowElement).getByText(rowData.testData)).toBeInTheDocument();
    });
  });

  it("should reset to original order when the related header cell is clicked three times", async () => {
    const { getSortButton, getTableBody } = renderExt(<Table columns={cols} data={data} />);
    await userEvent.click(getSortButton());
    await userEvent.click(getSortButton());
    await userEvent.click(getSortButton());
    const tableRows = getTableBody().children;
    data.forEach((rowData, index) => {
      expect(within(tableRows[index] as HTMLTableRowElement).getByText(rowData.testData)).toBeInTheDocument();
    });
  });

  it("should fill all the space horizontally when fluid prop is true", () => {
    const { getTableContainer, rerender } = renderExt(<Table columns={cols} data={data} fluid />);
    expect(getTableContainer()).toHaveClass("fluid");
    rerender(<Table columns={cols} data={data} />);
    expect(getTableContainer()).not.toHaveClass("fluid");
  });

  it("should render static colSpan across header, filter, body and footer cells", () => {
    const { queryByText, getHeaderCells, getFilterCells, getBodyCells, getFooterCells } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name", colSpan: 2, filter: true },
          { title: "Skipped", dataKey: "skipped", filter: true, footer: { type: "sum" } },
          { title: "Amount", dataKey: "amount", footer: { type: "sum" } },
        ]}
        data={[{ name: "John", skipped: 99, amount: 10 }]}
      />,
    );

    const headerCells = getHeaderCells();
    expect(headerCells).toHaveLength(2);
    expect(headerCells[0]).toHaveAttribute("colspan", "2");
    expect(headerCells[0]).toHaveTextContent("Name");
    expect(headerCells[1]).toHaveTextContent("Amount");
    expect(queryByText("Skipped")).not.toBeInTheDocument();

    const filterCells = getFilterCells();
    expect(filterCells).toHaveLength(2);
    expect(filterCells[0]).toHaveAttribute("colspan", "2");

    const bodyCells = getBodyCells();
    expect(bodyCells).toHaveLength(2);
    expect(bodyCells[0]).toHaveAttribute("colspan", "2");
    expect(bodyCells[0]).toHaveTextContent("John");

    const footerCells = getFooterCells();
    expect(footerCells).toHaveLength(2);
    expect(footerCells[0]).toHaveAttribute("colspan", "2");
    expect(footerCells[0]).toHaveTextContent("99");
    expect(footerCells[1]).toHaveTextContent("10");
  });

  it("should render static rowSpan attribute in cells and skip covered rows", () => {
    const { getFirstRow, getTableBody } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name", rowSpan: 2 },
          { title: "Age", dataKey: "age" },
        ]}
        data={[
          { name: "John", age: 30 },
          { name: "Jane", age: 25 },
        ]}
      />,
    );

    const firstRowCells = within(getFirstRow()).getAllByRole("cell");
    expect(firstRowCells[0]).toHaveAttribute("rowspan", "2");

    const secondRowCells = within(getTableBody().children[1] as HTMLTableRowElement).getAllByRole("cell");
    expect(secondRowCells).toHaveLength(1);
    expect(secondRowCells[0]).toHaveTextContent("25");
  });

  it("should keep every row of a rowSpan block in the same stripe group", () => {
    const { getTableBody } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name", rowSpan: 3 },
          { title: "Age", dataKey: "age" },
        ]}
        data={[
          { name: "John", age: 30 },
          { name: "John", age: 25 },
          { name: "John", age: 22 },
          { name: "Jane", age: 40 },
          { name: "Jane", age: 41 },
          { name: "Jane", age: 42 },
        ]}
        striped
      />,
    );

    const rows = Array.from(getTableBody().children) as HTMLTableRowElement[];
    rows.slice(0, 3).forEach(row => expect(row).not.toHaveClass("stripedRow"));
    rows.slice(3, 6).forEach(row => expect(row).toHaveClass("stripedRow"));
  });

  it("should not render cells covered by previous colspan", () => {
    const { getBodyCells } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name", colSpan: 2 },
          { title: "Skipped", dataKey: "skipped", colSpan: 2 },
          { title: "Status", dataKey: "status" },
        ]}
        data={[{ name: "John", skipped: "should not render", status: "Active" }]}
      />,
    );

    const cells = getBodyCells();
    expect(cells).toHaveLength(2);
    expect(cells[0]).toHaveTextContent("John");
    expect(cells[1]).toHaveTextContent("Active");
  });

  it("should render dynamic colSpan in body cells only and recalculate it when data changes", () => {
    const getNameColSpan = (rowData: object) => ("name" in rowData && rowData.name === "John" ? 2 : 1);
    const { getHeaderCells, getBodyCells, rerender } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name", colSpan: getNameColSpan },
          { title: "Age", dataKey: "age" },
        ]}
        data={[{ name: "John", age: 30 }]}
        reflectDataChanges
      />,
    );

    expect(getHeaderCells()).toHaveLength(2);
    expect(getHeaderCells()[0]).not.toHaveAttribute("colspan");

    let cells = getBodyCells();
    expect(cells.length).toBe(1);
    expect(cells[0]).toHaveAttribute("colspan", "2");

    rerender(
      <Table
        columns={[
          { title: "Name", dataKey: "name", colSpan: getNameColSpan },
          { title: "Age", dataKey: "age" },
        ]}
        data={[{ name: "Jane", age: 25 }]}
        reflectDataChanges
      />,
    );
    cells = getBodyCells();
    expect(cells.length).toBe(2);
    expect(cells[0]).not.toHaveAttribute("colspan");
  });

  it("should clamp spans to the available columns and rows", () => {
    const { getTableBody, getHeaderCells, getBodyCells } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name", colSpan: 20, rowSpan: 20 },
          { title: "Age", dataKey: "age" },
        ]}
        data={[
          { name: "John", age: 30 },
          { name: "Jane", age: 25 },
        ]}
      />,
    );

    const headerCells = getHeaderCells();
    expect(headerCells).toHaveLength(1);
    expect(headerCells[0]).toHaveAttribute("colspan", "2");

    const firstRowCells = getBodyCells();
    expect(firstRowCells).toHaveLength(1);
    expect(firstRowCells[0]).toHaveAttribute("colspan", "2");
    expect(firstRowCells[0]).toHaveAttribute("rowspan", "2");

    expect(within(getTableBody().children[1] as HTMLTableRowElement).queryAllByRole("cell")).toHaveLength(0);
  });

  it("should handle invalid span values", () => {
    const { getBodyCells } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name", colSpan: Number.NaN, rowSpan: -1 },
          { title: "Age", dataKey: "age" },
        ]}
        data={[{ name: "John", age: 30 }]}
      />,
    );

    const cells = getBodyCells();
    expect(cells).toHaveLength(2);
    expect(cells[0]).not.toHaveAttribute("colspan");
    expect(cells[0]).not.toHaveAttribute("rowspan");
  });

  it("should correctly handle rowSpan with filtered data", async () => {
    const { container, getTableBody } = renderExt(
      <Table
        data={[
          { name: "Alice", age: 28, group: "A" },
          { name: "Bob", age: 34, group: "B" },
          { name: "Charlie", age: 29, group: "A" },
          { name: "Dave", age: 42, group: "B" },
        ]}
        columns={[
          { title: "Group", dataKey: "group", rowSpan: 2, filter: true },
          { title: "Name", dataKey: "name" },
          { title: "Age", dataKey: "age" },
        ]}
        filterableTable
        border="cellBorders"
      />,
    );

    const filterInputs = container.querySelectorAll('[data-testid="inputItem"]');
    const groupColumnFilterInput = filterInputs[filterInputs.length - 1].querySelector("input") as HTMLInputElement;

    await userEvent.type(groupColumnFilterInput, "A");

    const rows = Array.from(getTableBody().children) as HTMLTableRowElement[];
    expect(rows).toHaveLength(2);

    const firstRowCells = within(rows[0]).getAllByRole("cell");
    expect(firstRowCells[0]).toHaveTextContent("A");
    expect(firstRowCells[0]).toHaveAttribute("rowspan", "2");

    const secondRowCells = within(rows[1]).getAllByRole("cell");
    expect(secondRowCells).toHaveLength(2);
    expect(secondRowCells[0]).toHaveTextContent("Charlie");
  });

  it("should render dynamic rowSpan in body cells based on row data", () => {
    const { getFirstRow, getTableBody } = renderExt(
      <Table
        columns={[
          {
            title: "Name",
            dataKey: "name",
            rowSpan: (row: object) => ("spanned" in row && row.spanned ? 2 : 1),
          },
          { title: "Age", dataKey: "age" },
        ]}
        data={[
          { name: "Alice", age: 28, spanned: true },
          { name: "Alice", age: 30, spanned: false },
          { name: "Bob", age: 25, spanned: false },
        ]}
      />,
    );

    const firstRowCells = within(getFirstRow()).getAllByRole("cell");
    expect(firstRowCells[0]).toHaveAttribute("rowspan", "2");
    expect(firstRowCells[0]).toHaveTextContent("Alice");

    const secondRowCells = within(getTableBody().children[1] as HTMLTableRowElement).getAllByRole("cell");
    expect(secondRowCells).toHaveLength(1);
    expect(secondRowCells[0]).toHaveTextContent("30");

    const thirdRowCells = within(getTableBody().children[2] as HTMLTableRowElement).getAllByRole("cell");
    expect(thirdRowCells).toHaveLength(2);
    expect(thirdRowCells[0]).toHaveTextContent("Bob");
  });

  it("should recalculate dynamic rowSpan after data is sorted", async () => {
    const { getTableBody, getSortButton } = renderExt(
      <Table
        columns={[
          {
            title: "Name",
            dataKey: "name",
            rowSpan: (row: object) => ("spanned" in row && row.spanned ? 2 : 1),
          },
          { title: "Age", dataKey: "age", sorting: {} },
        ]}
        data={[
          { name: "Alice", age: 28, spanned: true },
          { name: "Bob", age: 25 },
          { name: "Charlie", age: 30 },
        ]}
      />,
    );

    // Before sort: Alice is row 0, her rowspan=2 absorbs row 1's Name cell
    let rows = Array.from(getTableBody().children) as HTMLTableRowElement[];
    expect(within(rows[0]).getAllByRole("cell")[0]).toHaveAttribute("rowspan", "2");
    expect(within(rows[1]).getAllByRole("cell")).toHaveLength(1);

    // Sort ascending by age → Bob(25), Alice(28), Charlie(30)
    await userEvent.click(getSortButton());

    rows = Array.from(getTableBody().children) as HTMLTableRowElement[];
    expect(within(rows[0]).getAllByRole("cell")[0]).not.toHaveAttribute("rowspan");
    expect(within(rows[0]).getAllByRole("cell")[0]).toHaveTextContent("Bob");
    expect(within(rows[1]).getAllByRole("cell")[0]).toHaveAttribute("rowspan", "2");
    expect(within(rows[1]).getAllByRole("cell")[0]).toHaveTextContent("Alice");
    expect(within(rows[2]).getAllByRole("cell")).toHaveLength(1);
  });

  it("should show the first absorbed footer column value when colSpan absorbs multiple footer columns", () => {
    const { getFooterCells } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name", colSpan: 3 },
          { title: "Score", dataKey: "score", footer: { type: "sum" } },
          { title: "Amount", dataKey: "amount", footer: { type: "sum" } },
          { title: "City", dataKey: "city" },
        ]}
        data={[
          { name: "Alice", score: 80, amount: 100 },
          { name: "Bob", score: 90, amount: 200 },
        ]}
      />,
    );

    const footerCells = getFooterCells();
    expect(footerCells).toHaveLength(2);
    expect(footerCells[0]).toHaveAttribute("colspan", "3");
    expect(footerCells[0]).toHaveTextContent("170");
  });

  it("should add a spacer cell in the footer row to align with the selectable checkbox column", () => {
    const { getFooterCells } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name" },
          { title: "Amount", dataKey: "amount", footer: { type: "sum" } },
        ]}
        data={[{ name: "Alice", amount: 100 }]}
        selectable
        selectionKey="name"
      />,
    );

    const footerCells = getFooterCells();
    expect(footerCells).toHaveLength(2);
    expect(footerCells[0]).toHaveAttribute("colspan", "2");
    expect(footerCells[1]).toHaveTextContent("100");
  });

  it("should add a spacer cell in the footer row to align with the showFixedRowNumbers column", () => {
    const { getFooterCells } = renderExt(
      <Table
        columns={[
          { title: "Name", dataKey: "name" },
          { title: "Amount", dataKey: "amount", footer: { type: "sum" } },
        ]}
        data={[{ name: "Alice", amount: 100 }]}
        showFixedRowNumbers
      />,
    );

    const footerCells = getFooterCells();
    expect(footerCells).toHaveLength(2);
    expect(footerCells[0]).toHaveAttribute("colspan", "2");
    expect(footerCells[1]).toHaveTextContent("100");
  });

  it("should show locale default as placeholder in the global search input when filterPlaceholder prop is not given", () => {
    const { getFilterableTableInput } = renderExt(<Table columns={cols} data={data} filterableTable />);
    const filterInput = getFilterableTableInput();
    expect(filterInput).toHaveAttribute("placeholder", t("g.search"));
  });

  it("should render filterPlaceholder value as global filter search box placeholder", () => {
    const customPlaceholder = "Search in table...";
    const { getFilterableTableInput } = renderExt(
      <Table columns={cols} data={data} filterableTable filterPlaceholder={customPlaceholder} />,
    );
    const filterInput = getFilterableTableInput();
    expect(filterInput).toHaveAttribute("placeholder", customPlaceholder);
  });

  it("should render filterPlaceholder of column object value as filter search box placeholder for the corresponding column", () => {
    const namePlaceholder = "Search by name...";
    const surnamePlaceholder = "Search by surname...";
    const colsWithFilter = [
      { title: "Name", dataKey: "name", filter: true, filterPlaceholder: namePlaceholder },
      { title: "SurName", dataKey: "surname", filter: true, filterPlaceholder: surnamePlaceholder },
    ];
    const { getColumnFilterInputs } = renderExt(<Table columns={colsWithFilter} data={data} />);
    expect(getColumnFilterInputs()[0]).toHaveAttribute("placeholder", namePlaceholder);
    expect(getColumnFilterInputs()[1]).toHaveAttribute("placeholder", surnamePlaceholder);
  });

  it("should not set a placeholder on the column filter input when filterPlaceholder is not defined on the column", () => {
    const colsWithFilter = [{ title: "Name", dataKey: "name", filter: true }];
    const { getColumnFilterInputs } = renderExt(<Table columns={colsWithFilter} data={data} />);
    expect(getColumnFilterInputs()[0]).not.toHaveAttribute("placeholder");
  });

  it("should use filterPlaceholder on global search and column filterPlaceholders simultaneously without conflict", () => {
    const namePlaceholder = "Search by name...";
    const customPlaceholder = "Search in table...";
    const colsWithFilter = [{ title: "Name", dataKey: "name", filter: true, filterPlaceholder: namePlaceholder }];

    const { getFilterableTableInput, getColumnFilterInputs } = renderExt(
      <Table columns={colsWithFilter} data={data} filterableTable filterPlaceholder={customPlaceholder} />,
    );
    const filterInput = getFilterableTableInput();
    expect(filterInput).toHaveAttribute("placeholder", customPlaceholder);
    expect(getColumnFilterInputs()[0]).toHaveAttribute("placeholder", namePlaceholder);
  });

  it("should apply locale-aware filtering in both global and column based search inputs", async () => {
    // 'i' is omitted: İ, ı, I all normalize to 'i', so the İ case already covers bidirectional matching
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
    const localeCols = [{ title: "Şehir", dataKey: "city", filter: true }];
    const localeData = cities.map((city, i) => ({ testData: `Row ${i + 1}`, city }));
    for (const locale of ["tr", "en"] as const) {
      const { getFilterableTableInput, getColumnFilterInputs, unmount } = renderExt(
        <MotifProvider locale={locale}>
          <Table columns={localeCols} data={localeData} filterableTable />
        </MotifProvider>,
      );

      const globalInput = getFilterableTableInput();
      const columnInput = getColumnFilterInputs()[0];

      for (const char of chars) {
        await userEvent.clear(columnInput);
        await userEvent.type(columnInput, char);
        expect(screen.getByText(charExpectedCity[char])).toBeInTheDocument();
      }
      await userEvent.clear(columnInput);

      await userEvent.type(globalInput, "İ");
      expect(screen.getByText("ISPARTA")).toBeInTheDocument();
      expect(screen.queryByText("SÖKE")).not.toBeInTheDocument();

      unmount();
    }
  });

  it("should fetch and render data from options.url in useServerTable (url mode), defaulting total to data length", async () => {
    const rows = [{ name: "Ann" }, { name: "Ben" }];
    global.fetch = jest.fn().mockResolvedValue(jsonResponse(rows));

    const { getCountText } = renderExt(
      <ServerTable columns={[{ title: "Name", dataKey: "name" }]} options={{ url: "https://api.test/users" }} />,
    );

    await waitFor(() => expect(screen.getByText("Ann")).toBeInTheDocument());
    expect(screen.getByText("Ben")).toBeInTheDocument();
    expect(getCountText()).toHaveTextContent(t("table.totalRecords", { total: 2 }));
    expect(global.fetch).toHaveBeenCalledWith("https://api.test/users?", expect.objectContaining({ method: "GET" }));
  });

  it("should resolve totalRecords from the response body via totalCount.bodyKey", async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse({ items: [{ name: "Ann" }], total: 42 }));
    const { getCountText } = renderExt(
      <ServerTable
        columns={[{ title: "Name", dataKey: "name" }]}
        options={{ url: "https://api.test/users", itemsKey: "items", totalCount: { bodyKey: "total" } }}
      />,
    );
    await waitFor(() => expect(screen.getByText("Ann")).toBeInTheDocument());
    expect(getCountText()).toHaveTextContent(t("table.totalRecords", { total: 42 }));
  });

  it("should send params as a JSON body instead of a query string when method is POST", async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse([{ name: "Ann" }]));
    renderExt(
      <ServerTable
        columns={[{ title: "Name", dataKey: "name" }]}
        options={{
          url: "https://api.test/search",
          method: "POST",
          pageSize: 5,
          queryStringKeys: { page: "page", pageSize: "size" },
        }}
      />,
    );
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    const [calledUrl, calledInit] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe("https://api.test/search");
    expect(calledInit.method).toBe("POST");
    expect(JSON.parse(calledInit.body as string)).toEqual({ page: "1", size: "5" });
  });

  it("should combine pagination, sorting and filtering in server mode, sending the correct request each time and resetting to page 1 on sort/filter", async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse([{ name: "Ann" }], { headers: { "X-Total-Count": "20" } }));
    const { getSortButton, getPaginationBar, getFilterableTableInput, getColumnFilterInputs } = renderExt(
      <ServerTable
        columns={[{ title: "Name", dataKey: "name", sorting: {}, filter: true }]}
        filterableTable
        reflectDataChanges
        pagination={{ rowsPerPage: 2 }}
        options={{
          url: "https://api.test/users",
          pageSize: 2,
          filterKeyPressRequestDelay: 0,
          queryStringKeys: {
            page: "_page",
            pageSize: "_limit",
            sortBy: "_sort",
            sortOrder: "_order",
            query: "q",
            columnFilter: dataKey => `${dataKey}_like`,
          },
          totalCount: { headerKey: "X-Total-Count" },
        }}
      />,
    );

    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith("https://api.test/users?_page=1&_limit=2", expect.anything()));

    await userEvent.click(within(getPaginationBar()).getByText("2"));
    await waitFor(() => expect(global.fetch).toHaveBeenLastCalledWith("https://api.test/users?_page=2&_limit=2", expect.anything()));

    await userEvent.click(getSortButton());
    await waitFor(() =>
      expect(global.fetch).toHaveBeenLastCalledWith("https://api.test/users?_page=1&_limit=2&_sort=name&_order=asc", expect.anything()),
    );

    await userEvent.type(getColumnFilterInputs()[0], "An");
    await waitFor(() =>
      expect(global.fetch).toHaveBeenLastCalledWith(
        "https://api.test/users?_page=1&_limit=2&_sort=name&_order=asc&name_like=An",
        expect.anything(),
      ),
    );

    await userEvent.type(getFilterableTableInput(), "x");
    await waitFor(() =>
      expect(global.fetch).toHaveBeenLastCalledWith(
        "https://api.test/users?_page=1&_limit=2&_sort=name&_order=asc&q=x&name_like=An",
        expect.anything(),
      ),
    );
  });

  it("should allow using a custom fetcher function in useServerTable (fetcher mode) instead of options.url", async () => {
    const fetcher = jest.fn().mockResolvedValue({ data: [{ name: "Ann" }], totalRecords: 1 });
    renderExt(<ServerTable columns={[{ title: "Name", dataKey: "name" }]} fetcher={fetcher} options={{ pageSize: 5 }} />);

    await waitFor(() => expect(screen.getByText("Ann")).toBeInTheDocument());
    expect(fetcher).toHaveBeenCalledWith(expect.objectContaining({ page: 1, pageSize: 5, sort: {}, filters: { main: "", columns: {} } }));
  });

  it("should ignore a stale request's result when a newer request has already superseded it", async () => {
    const resolvers: Array<(value: { data: { name: string }[]; totalRecords: number }) => void> = [];
    const fetcher = jest.fn(() => new Promise<{ data: { name: string }[]; totalRecords: number }>(resolve => resolvers.push(resolve)));

    const { getSortButton } = renderExt(
      <ServerTable
        columns={[{ title: "Name", dataKey: "name", sorting: {} }]}
        fetcher={fetcher}
        options={{ pageSize: 1 }}
        reflectDataChanges
      />,
    );

    await waitFor(() => expect(resolvers).toHaveLength(1));
    resolvers[0]({ data: [{ name: "InitialRow" }], totalRecords: 1 });
    await waitFor(() => expect(screen.getByText("InitialRow")).toBeInTheDocument());

    await userEvent.click(getSortButton());
    await waitFor(() => expect(resolvers).toHaveLength(2));

    // A second sort click supersedes the first (still-pending) request before it resolves.
    await userEvent.click(getSortButton());
    await waitFor(() => expect(resolvers).toHaveLength(3));

    resolvers[2]({ data: [{ name: "FreshRow" }], totalRecords: 1 });
    await waitFor(() => expect(screen.getByText("FreshRow")).toBeInTheDocument());

    resolvers[1]({ data: [{ name: "StaleRow" }], totalRecords: 1 });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(screen.queryByText("StaleRow")).not.toBeInTheDocument();
    expect(screen.getByText("FreshRow")).toBeInTheDocument();
  });

  it("should use the explicit totalRecords prop for the pagination total and not re-slice already-paginated data", () => {
    const onePage = [{ testData: "Row A" }, { testData: "Row B" }];
    const { getPaginationBar, getTableBody } = renderExt(
      <Table columns={cols} data={onePage} totalRecords={20} pagination={{ rowsPerPage: 2 }} />,
    );
    expect(getTableBody().querySelectorAll("tr").length).toBe(2);
    expect(within(getPaginationBar()).getByText("10")).toBeInTheDocument();
  });

  it("should still paginate client-side data and notify onPageChange, independent of whether totalRecords is set", async () => {
    const onPageChange = jest.fn();
    const { getPaginationBar, getTableBody } = renderExt(
      <Table columns={cols} data={data} pagination={{ rowsPerPage: 2 }} onPageChange={onPageChange} />,
    );
    expect(getTableBody().querySelectorAll("tr").length).toBe(2);
    await userEvent.click(within(getPaginationBar()).getByText("2"));
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(getTableBody().querySelectorAll("tr").length).toBe(1);
  });

  it("should call onFilterChange immediately as the user types by default", async () => {
    const onFilterChange = jest.fn();
    const { getFilterableTableInput } = renderExt(<Table columns={cols} data={data} filterableTable onFilterChange={onFilterChange} />);
    await userEvent.type(getFilterableTableInput(), "A");
    expect(onFilterChange).toHaveBeenLastCalledWith("A", undefined);
  });

  it("should not call onFilterChange while typing when disableFilterOnKeyPress is true, only on Enter", async () => {
    const onFilterChange = jest.fn();
    const { getFilterableTableInput } = renderExt(
      <Table columns={cols} data={data} filterableTable disableFilterOnKeyPress onFilterChange={onFilterChange} />,
    );
    const filterInput = getFilterableTableInput();
    await userEvent.type(filterInput, "A");
    expect(onFilterChange).not.toHaveBeenCalled();

    await userEvent.type(filterInput, "{Enter}");
    expect(onFilterChange).toHaveBeenCalledWith("A", true);
  });

  it("should call onFilterChange when the search button is clicked when disableFilterOnKeyPress is true", async () => {
    const onFilterChange = jest.fn();
    const { getFilterableTableInput } = renderExt(
      <Table columns={cols} data={data} filterableTable disableFilterOnKeyPress onFilterChange={onFilterChange} />,
    );
    const filterInput = getFilterableTableInput();
    await userEvent.type(filterInput, "A");
    const inputContainer = filterInput.closest('[data-testid="inputItem"]') as HTMLElement;
    await userEvent.click(within(inputContainer).getByText("search"));
    expect(onFilterChange).toHaveBeenCalledWith("A", true);
  });

  it("should call onFilterChange immediately when the filter input's clear button is clicked, regardless of disableFilterOnKeyPress", async () => {
    const onFilterChange = jest.fn();
    const { getFilterableTableInput } = renderExt(<Table columns={cols} data={data} filterableTable onFilterChange={onFilterChange} />);
    const filterInput = getFilterableTableInput();
    await userEvent.type(filterInput, "A");
    const inputContainer = filterInput.closest('[data-testid="inputItem"]') as HTMLElement;
    await userEvent.click(within(inputContainer).getByText("cancel_outline"));
    expect(onFilterChange).toHaveBeenLastCalledWith("", true);
  });

  it("should call onSelectionChange using selectionKey values", async () => {
    const onSelectionChange = jest.fn();
    const rows = [
      { id: 10, name: "Ann" },
      { id: 20, name: "Ben" },
    ];
    const { getCheckboxes, getSelectAllCheckbox } = renderExt(
      <Table
        columns={[{ title: "Name", dataKey: "name" }]}
        data={rows}
        selectable
        selectionKey="id"
        onSelectionChange={onSelectionChange}
      />,
    );

    const lastCall = () => {
      const [changedIds, selected, selectedIds] = onSelectionChange.mock.calls.at(-1) as [number[], boolean, number[]];
      return [changedIds, selected, [...selectedIds].sort((a, b) => a - b)];
    };

    await userEvent.click(getCheckboxes()[1].firstElementChild as HTMLInputElement);
    expect(lastCall()).toEqual([[10], true, [10]]);

    await userEvent.click(getCheckboxes()[2].firstElementChild as HTMLInputElement);
    expect(lastCall()).toEqual([[20], true, [10, 20]]);

    await userEvent.click(getCheckboxes()[1].firstElementChild as HTMLInputElement);
    expect(lastCall()).toEqual([[10], false, [20]]);

    await userEvent.click(getSelectAllCheckbox());
    expect(lastCall()).toEqual([[10, 20], true, [10, 20]]);

    await userEvent.click(getSelectAllCheckbox());
    expect(lastCall()).toEqual([[10, 20], false, []]);
  });

  it("should scope select-all/deselect-all to the current page only when paginated", async () => {
    const onSelectionChange = jest.fn();
    const rows = Array.from({ length: 4 }, (_, i) => ({ id: i + 1, name: `Row ${i}` }));
    const { getSelectAllCheckbox, getPaginationBar } = renderExt(
      <Table
        columns={[{ title: "Name", dataKey: "name" }]}
        data={rows}
        selectable
        selectionKey="id"
        pagination={{ rowsPerPage: 2 }}
        onSelectionChange={onSelectionChange}
      />,
    );

    await userEvent.click(getSelectAllCheckbox());
    expect(onSelectionChange).toHaveBeenLastCalledWith([1, 2], true, [1, 2]);

    await userEvent.click(within(getPaginationBar()).getByText("2"));
    expect(getSelectAllCheckbox()).not.toBeChecked();

    await userEvent.click(getSelectAllCheckbox());
    expect(onSelectionChange).toHaveBeenLastCalledWith([3, 4], true, [1, 2, 3, 4]);
  });

  it("should not re-apply a defaultSelectedIds entry that the user has manually deselected, even after the data reloads", async () => {
    const makeRows = () => [
      { id: 1, name: "Ann" },
      { id: 2, name: "Ben" },
    ];
    const cols = [{ title: "Name", dataKey: "name" }];
    const { getCheckboxes, rerender } = renderExt(
      <Table columns={cols} data={makeRows()} selectable selectionKey="id" defaultSelectedIds={[1]} reflectDataChanges />,
    );
    expect(getCheckboxes()[1].firstElementChild).toBeChecked();

    await userEvent.click(getCheckboxes()[1].firstElementChild as HTMLInputElement);
    expect(getCheckboxes()[1].firstElementChild).not.toBeChecked();

    rerender(<Table columns={cols} data={makeRows()} selectable selectionKey="id" defaultSelectedIds={[1]} reflectDataChanges />);
    expect(getCheckboxes()[1].firstElementChild).not.toBeChecked();
  });

  it("should apply a defaultSelectedIds entry the moment its row appears, even on a later data reload", () => {
    const cols = [{ title: "Name", dataKey: "name" }];
    const { getCheckboxes, rerender } = renderExt(
      <Table columns={cols} data={[{ id: 1, name: "Ann" }]} selectable selectionKey="id" defaultSelectedIds={[5]} reflectDataChanges />,
    );
    expect(getCheckboxes()[1].firstElementChild).not.toBeChecked();

    rerender(
      <Table columns={cols} data={[{ id: 5, name: "Eve" }]} selectable selectionKey="id" defaultSelectedIds={[5]} reflectDataChanges />,
    );
    expect(getCheckboxes()[1].firstElementChild).toBeChecked();
  });

  it("should reflect the new row's own selection state (not the previous row's) when different data lands at the same position", async () => {
    const cols = [{ title: "Name", dataKey: "name" }];
    const { getCheckboxes, rerender } = renderExt(
      <Table columns={cols} data={[{ id: 1, name: "Ann" }]} selectable selectionKey="id" reflectDataChanges />,
    );
    await userEvent.click(getCheckboxes()[1].firstElementChild as HTMLInputElement);
    expect(getCheckboxes()[1].firstElementChild).toBeChecked();

    rerender(<Table columns={cols} data={[{ id: 99, name: "Zed" }]} selectable selectionKey="id" reflectDataChanges />);
    expect(screen.getByText("Zed")).toBeInTheDocument();
    expect(getCheckboxes()[1].firstElementChild).not.toBeChecked();
  });

  it("should reset other columns' sort direction when a different column is sorted (single-column sort only)", async () => {
    const cols = [
      { title: "Name", dataKey: "name", sorting: {} },
      { title: "Age", dataKey: "age", sorting: {} },
    ];
    const data = [
      { name: "Zed", age: 20 },
      { name: "Amy", age: 20 },
      { name: "Mid", age: 5 },
    ];
    const { getHeaderCells, getTableBody } = renderExt(<Table columns={cols} data={data} />);

    await userEvent.click(within(getHeaderCells()[0]).getByRole("button")); // Name'e göre sırala
    await userEvent.click(within(getHeaderCells()[1]).getByRole("button")); // Age'e göre sırala

    const rows = Array.from(getTableBody().children) as HTMLTableRowElement[];
    expect(within(rows[0]).getByText("Mid")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Zed")).toBeInTheDocument(); // orijinal array sırası (Zed index 0)
    expect(within(rows[2]).getByText("Amy")).toBeInTheDocument(); // Amy index 1 — age eşitliğinde tie-break
  });
});
