export interface InfiniteScrollFooterPropsInterface {
  /** Items rendered so far; a change re-checks the end of the list after each batch. */
  loadedCount: number;
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  /** Shown once everything is loaded, e.g. "All 20 services shown". */
  endLabel: string;
}
