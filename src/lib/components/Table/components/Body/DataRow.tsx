import styles from "../../Table.module.scss";
import Checkbox from "@/components/Checkbox";
import DataCell from "@/components/Table/components/Body/DataCell";
import { MouseEvent, useContext } from "react";
import { TableContext } from "@/components/Table/TableContext";
import { RowDetail } from "@/components/Table/types";
import { sanitizeModuleClasses } from "../../../../../utils/cssUtils";

type Props = {
  rowNumberStatic: number;
  row: RowDetail;
  rowIndex: number;
  isStripe?: boolean;
};

const DataRow = (props: Props) => {
  const { rowNumberStatic, row, rowIndex, isStripe } = props;
  const { columns, showFixedRowNumbers, selectable, selectHandler, rowColorCallback, spannedCellsMap, clickableRows, onRowClick } =
    useContext(TableContext);

  const handleOwnCellClick = clickableRows ? (event: MouseEvent<HTMLTableCellElement>) => onRowClick?.(row.data, event) : undefined;

  const className = sanitizeModuleClasses(styles, isStripe && "stripedRow", row.isSelected && "selected", rowColorCallback?.(row.data));

  return (
    <tr className={className}>
      {selectable && (
        <td className={styles.selectable}>
          <Checkbox size="sm" onChange={() => selectHandler?.({ row })} checked={row.isSelected} />
        </td>
      )}
      {showFixedRowNumbers ? (
        <td className={handleOwnCellClick && styles.clickableCell} onClick={handleOwnCellClick}>
          {rowNumberStatic}
        </td>
      ) : null}
      {columns.map((column, cIndex) => {
        const span = spannedCellsMap.get(`${rowIndex}-${cIndex}`);
        return (
          span && (
            <DataCell
              key={`${row.rowId}-${cIndex}`}
              column={column}
              rowData={row.data}
              span={span}
              onClick={span.rowSpan > 1 ? undefined : handleOwnCellClick}
            />
          )
        );
      })}
    </tr>
  );
};

export default DataRow;
