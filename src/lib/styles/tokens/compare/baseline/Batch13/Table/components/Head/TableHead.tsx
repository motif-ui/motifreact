import HeaderCell from "./HeaderCell";
import { ReactNode, useContext } from "react";
import { TableContext } from "../../TableContext";
import { RowBackground } from "../../types";
import styles from "../../TableBaseline.module.scss";
import HeaderRow from "./HeaderRow";
import FilterColumnsRow from "./FilterColumnsRow";
import RowSelectionCell from "./RowSelectionCell";
import { getRenderableHeaderColumns } from "../../helper";

type Props = {
  background: RowBackground;
  header?: ReactNode;
};

const TableHead = ({ background, header }: Props) => {
  const { columns, showFixedRowNumbers, selectable, filterableTable, filterableColumns, numberOfVisibleColumns } = useContext(TableContext);

  return (
    <thead className={styles[background]} data-testid="TableHead">
      {(filterableTable || header) && <HeaderRow colspan={numberOfVisibleColumns} header={header} />}
      <tr>
        {selectable && <RowSelectionCell />}
        {showFixedRowNumbers && <th>#</th>}
        {getRenderableHeaderColumns(columns).map(({ column, index, colSpan }) => (
          <HeaderCell key={"0-" + index} index={index} column={column} colSpan={colSpan} />
        ))}
      </tr>
      {filterableColumns && <FilterColumnsRow />}
    </thead>
  );
};

export default TableHead;
