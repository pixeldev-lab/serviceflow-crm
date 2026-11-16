export interface SearchInputPropsInterface {
  /** Applied search value, usually from the URL. */
  value: string;
  /** Called with the debounced value once the user stops typing. */
  onSearch: (value: string) => void;
  placeholder?: string;
  className?: string;
}
