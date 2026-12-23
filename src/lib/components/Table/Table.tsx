import { RowClickHandler, RowColor, TableProps } from "./types";
import { TableProvider } from "@/components/Table/TableContext";
import TableContainer from "@/components/Table/components/TableContainer";
import { PropsWithRef } from "../../types";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";

const Table = <T extends object>(props: PropsWithRef<TableProps<T>, HTMLDivElement>) => {
  const {
    columns,
    data,
    totalRecords,
    onSortChange,
    onFilterChange,
    onColumnFilterChange,
    onPageChange,
    showFixedRowNumbers,
    pagination,
    selectable,
    selectionKey,
    defaultSelectedIds,
    onSelectionChange,
    filterableTable,
    filterPlaceholder,
    disableFilterOnKeyPress,
    reflectDataChanges,
    rowColorCallback,
    clickableRows,
    onRowClick,
    ref,
    ...rest
  } = usePropsWithThemeDefaults("Table", props);

  return (
    <TableProvider
      columns={columns}
      dataRaw={data}
      totalRecords={totalRecords}
      onSortChange={onSortChange}
      onFilterChange={onFilterChange}
      onColumnFilterChange={onColumnFilterChange}
      onPageChange={onPageChange}
      showFixedRowNumbers={showFixedRowNumbers}
      pagination={pagination}
      selectable={selectable}
      selectionKey={selectionKey}
      defaultSelectedIds={defaultSelectedIds}
      onSelectionChange={onSelectionChange}
      filterableTable={filterableTable}
      filterPlaceholder={filterPlaceholder}
      disableFilterOnKeyPress={disableFilterOnKeyPress}
      reflectDataChanges={reflectDataChanges}
      rowColorCallback={rowColorCallback as (rowData: object) => RowColor | undefined}
      clickableRows={clickableRows}
      onRowClick={onRowClick as RowClickHandler | undefined}
    >
      <TableContainer {...rest} ref={ref} />
    </TableProvider>
  );
};

Table.displayName = "Table";
export default Table;
