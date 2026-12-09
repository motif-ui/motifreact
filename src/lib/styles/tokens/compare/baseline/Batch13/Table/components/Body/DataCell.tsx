import { getSpanProps } from "../../helper";
import { Column, ResolvedCellSpan } from "../../types";
import { getValueByChainedKey } from "src/utils/utils";

type Props = {
  column: Column;
  rowData: object;
  span: ResolvedCellSpan;
};

const DataCell = (props: Props) => {
  const { column, rowData, span } = props;
  const data = getValueByChainedKey<never>(rowData, column.dataKey);
  const content = column.render?.(data) ?? (data as string);

  return <td {...getSpanProps(span.colSpan, span.rowSpan)}>{typeof content === "boolean" ? String(content) : content}</td>;
};

export default DataCell;
