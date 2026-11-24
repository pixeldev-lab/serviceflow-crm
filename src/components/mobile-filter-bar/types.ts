export interface ActiveFilterChipInterface {
  key: string;
  label: string;
  onRemove: () => void;
}

export interface MobileFilterBarPropsInterface {
  search: string;
  onSearch: (value: string) => void;
  /** Name of the search field for screen readers, e.g. "Search clients". */
  searchLabel: string;
  /** Active filters shown as removable chips; their count is shown on the button. */
  chips: ActiveFilterChipInterface[];
  onOpenFilters: () => void;
}
