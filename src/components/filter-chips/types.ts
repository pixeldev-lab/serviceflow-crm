export interface FilterChipOptionInterface<ValueType extends string> {
  value: ValueType;
  label: string;
}

interface FilterChipsBaseInterface<ValueType extends string> {
  options: FilterChipOptionInterface<ValueType>[];
  /** One line that scrolls sideways instead of wrapping (chip rows above lists). */
  isScrollable?: boolean;
}

export interface SingleFilterChipsPropsInterface<
  ValueType extends string,
> extends FilterChipsBaseInterface<ValueType> {
  isMultiple?: false;
  /** Tapping the selected chip again clears it (unless `isRequired`). */
  value: ValueType | null;
  onChange: (value: ValueType | null) => void;
  /** Keep one option selected, e.g. for sorting. */
  isRequired?: boolean;
}

export interface MultipleFilterChipsPropsInterface<
  ValueType extends string,
> extends FilterChipsBaseInterface<ValueType> {
  isMultiple: true;
  value: ValueType[];
  onChange: (value: ValueType[]) => void;
}

export type FilterChipsPropsType<ValueType extends string> =
  SingleFilterChipsPropsInterface<ValueType> | MultipleFilterChipsPropsInterface<ValueType>;
