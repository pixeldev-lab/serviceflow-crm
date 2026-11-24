export interface ResultsLabelPropsInterface {
  /** Null while there is no number: the first load, an error or a view without a count. */
  count: number | null;
  isLoading: boolean;
}
