import styles from "../../Table.module.scss";
import { MouseEventHandler } from "react";
import { getSpanProps } from "@/components/Table/helper";
import { Column, ResolvedCellSpan } from "@/components/Table/types";
import { getValueByChainedKey } from "../../../../../utils/utils";

type Props = {
  column: Column;
  rowData: object;
  span: ResolvedCellSpan;
  onClick?: MouseEventHandler<HTMLTableCellElement>;
};

const DataCell = (props: Props) => {
  const { column, rowData, span, onClick } = props;
  const data = getValueByChainedKey<never>(rowData, column.dataKey);
  const content = column.render?.(data) ?? (data as string);

  return (
    <td {...getSpanProps(span.colSpan, span.rowSpan)} className={onClick && styles.clickableCell} onClick={onClick}>
      {typeof content === "boolean" ? String(content) : content}
    </td>
  );
};

export default DataCell;
