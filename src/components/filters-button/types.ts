export interface FiltersButtonPropsInterface {
  /** Active filters behind the button. */
  count: number;
  onClick: () => void;
  /** Phones: the icon alone. */
  isIconOnly?: boolean;
}
