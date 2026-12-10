import styles from "../../TableBaseline.module.scss";
import FilterCell from "./FilterCell";
import { useContext } from "react";
import { TableContext } from "../../TableContext";
import { getRenderableHeaderColumns, getSpanProps } from "../../helper";

const FilterColumnsRow = () => {
  const { columns, showFixedRowNumbers, selectable } = useContext(TableContext);

  return (
    <tr className={styles.trColumnFilters}>
      {selectable && <th />}
      {showFixedRowNumbers && <th />}
      {getRenderableHeaderColumns(columns).map(({ column, index, colSpan }) => {
        const key = "0-filter" + index;
        return column.filter ? (
          <FilterCell index={index} key={key} colSpan={colSpan} placeholder={column.filterPlaceholder} />
        ) : (
          <th key={key} {...getSpanProps(colSpan)} />
        );
      })}
    </tr>
  );
};

export default FilterColumnsRow;
