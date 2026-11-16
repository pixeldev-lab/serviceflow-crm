export interface FilterChipOptionInterface<ValueType extends string> {
  value: ValueType;
  label: string;
}

export interface FilterChipsPropsInterface<ValueType extends string> {
  options: FilterChipOptionInterface<ValueType>[];
  /** Single choice; tapping the selected chip again clears it (unless `isRequired`). */
  value: ValueType | null;
  onChange: (value: ValueType | null) => void;
  /** Keep one option selected, e.g. for sorting. */
  isRequired?: boolean;
}
