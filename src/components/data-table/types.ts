import type { TableProps } from 'antd';

export interface DataTablePropsInterface<RecordType> extends Omit<
  TableProps<RecordType>,
  'scroll'
> {
  /** Width below which the table scrolls horizontally instead of squeezing columns. */
  minWidth: number;
  /** Space to keep between the table and the bottom of the window. */
  bottomOffset?: number;
}
