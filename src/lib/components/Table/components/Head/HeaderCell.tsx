import styles from "../../Table.module.scss";
import { MotifIconButton } from "@/components/Motif/Icon";
import { getSpanProps } from "@/components/Table/helper";
import { Column, RowBackground } from "@/components/Table/types";
import { useContext } from "react";
import { TableContext } from "../../TableContext";
import CustomFilterButton from "@/components/Table/components/Head/CustomFilterButton";

type Props = {
  index: number;
  column: Column;
  colSpan?: number;
  background: RowBackground;
};

const HeaderCell = (props: Props) => {
  const { index, column, colSpan, background } = props;
  const { updateSortState, columnStates } = useContext(TableContext);

  const lastSortDirection = columnStates[index]?.lastSortDirection;
  const iconName = lastSortDirection === "asc" ? "keyboard_arrow_up" : lastSortDirection === "desc" ? "keyboard_arrow_down" : "expand_all";

  return (
    <th {...(column.width && { style: { width: column.width } })} {...getSpanProps(colSpan)}>
      <div className={styles.thContent}>
        <span>{column.title}</span>
        {column.sorting && (
          <MotifIconButton
            name={iconName}
            variant={background === "opposite" ? "negative" : "strong"}
            size="sm"
            onClick={() => updateSortState(index)}
          />
        )}
        {column.customFilter && <CustomFilterButton index={index} customFilter={column.customFilter} background={background} />}
      </div>
    </th>
  );
};

export default HeaderCell;
