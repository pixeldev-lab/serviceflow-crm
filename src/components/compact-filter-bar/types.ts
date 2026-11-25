export interface ActiveFilterChipInterface {
  key: string;
  label: string;
  onRemove: () => void;
}

export interface CompactFilterBarPropsInterface {
  search: string;
  onSearch: (value: string) => void;
  /** Name of the search field for screen readers, e.g. "Search clients". */
  searchLabel: string;
  /** Tablets with a mouse: what is searched, behind the "?" in the field. */
  searchDescription: string;
  /** Active filters shown as removable chips; their count is shown on the button. */
  chips: ActiveFilterChipInterface[];
  onOpenFilters: () => void;
}
