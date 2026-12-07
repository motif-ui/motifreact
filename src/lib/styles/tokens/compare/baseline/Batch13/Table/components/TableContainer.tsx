import styles from "../TableBaseline.module.scss";
import TableHead from "./Head/TableHead";
import TableBody from "./Body/TableBody";
import ColumnFootArea from "./Foot/ColumnFootArea";
import { TableProps } from "../types";
import FooterForNumbers from "./Foot/FooterForNumbers";
import { PropsWithRef } from "src/lib/types";
import { sanitizeModuleRootClasses } from "src/utils/cssUtils";
import TableTitleSection from "./TableTitleSection";

type Props = Omit<
  TableProps,
  | "columns"
  | "data"
  | "showFixedRowNumbers"
  | "pagination"
  | "selectable"
  | "selectionKey"
  | "onSelectionChange"
  | "filterableTable"
  | "rowColorCallback"
  | "reflectDataChanges"
>;

const TableContainer = (props: PropsWithRef<Props, HTMLDivElement>) => {
  const {
    title,
    subtitle,
    header,
    headerColsBackground = "solid",
    footer,
    border = "cellBorders",
    hoverable,
    striped,
    loading,
    emptyMessage,
    footerColsBackground = "solid",
    hideTotalRecords,
    ref,
    distributeColsEvenly,
    fluid,
    className,
    style,
  } = props;

  const classNames = sanitizeModuleRootClasses(styles, className, [
    ["bordered", border],
    hoverable && "hoverable",
    distributeColsEvenly && "distributeColsEvenly",
    fluid && "fluid",
  ]);

  return (
    <div ref={ref} className={classNames} style={style}>
      <TableTitleSection title={title} subtitle={subtitle} />
      <table>
        <TableHead background={headerColsBackground} header={header} />
        <TableBody loading={loading} emptyMessage={emptyMessage} striped={striped} />
        <ColumnFootArea background={footerColsBackground} customFooter={footer} />
      </table>
      {!loading && <FooterForNumbers hideTotalRecordsMessage={hideTotalRecords} loading={loading} />}
    </div>
  );
};

export default TableContainer;
