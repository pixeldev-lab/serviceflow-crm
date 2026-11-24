export interface SearchInputPropsInterface {
  /** Applied search value, usually from the URL. */
  value: string;
  /** Called with the debounced value once the user stops typing. */
  onSearch: (value: string) => void;
  /** Name for screen readers, e.g. "Search clients"; the placeholder is "Search" everywhere. */
  label: string;
  /** What the search looks through, shown by the "?" in the field; phones do not have it. */
  description?: string;
  className?: string;
}
