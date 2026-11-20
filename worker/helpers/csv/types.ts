export type CsvValueType = string | number | null;

export type CsvCellGetterType<RowType> = (row: RowType) => CsvValueType;

export interface CsvColumnInterface<RowType> {
  header: string;
  value: CsvCellGetterType<RowType>;
}
