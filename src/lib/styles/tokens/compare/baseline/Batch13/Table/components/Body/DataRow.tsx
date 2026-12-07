import styles from "../../TableBaseline.module.scss";
import Checkbox from "@/components/Checkbox";
import DataCell from "./DataCell";
import { useContext } from "react";
import { TableContext } from "../../TableContext";
import { RowDetail } from "../../types";
import { sanitizeModuleClasses } from "src/utils/cssUtils";

type Props = {
  rowNumberStatic: number;
  row: RowDetail;
  rowIndex: number;
  isStripe?: boolean;
};

const DataRow = (props: Props) => {
  const { rowNumberStatic, row, rowIndex, isStripe } = props;
  const { columns, showFixedRowNumbers, selectable, selectHandler, rowColorCallback, spannedCellsMap } = useContext(TableContext);

  const className = sanitizeModuleClasses(styles, isStripe && "stripedRow", row.isSelected && "selected", rowColorCallback?.(row.data));

  return (
    <tr className={className}>
      {selectable && (
        <td className={styles.selectable}>
          <Checkbox size="sm" onChange={() => selectHandler?.({ row })} checked={row.isSelected} />
        </td>
      )}
      {showFixedRowNumbers ? <td>{rowNumberStatic}</td> : null}
      {columns.map((column, cIndex) => {
        const span = spannedCellsMap.get(`${rowIndex}-${cIndex}`);
        return span && <DataCell key={`${row.rowId}-${cIndex}`} column={column} rowData={row.data} span={span} />;
      })}
    </tr>
  );
};

export default DataRow;
