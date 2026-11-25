import type { ReactNode } from 'react';

export interface FilterSheetPropsInterface {
  open: boolean;
  onClose: () => void;
  /** Filter fields. Changes apply right away, so the list behind updates live. */
  children: ReactNode;
  onReset: () => void;
  /** Results for the current filters; null while there is no number. */
  resultCount: number | null;
  /** A new number is on its way: the button keeps the last one until then. */
  isCountLoading: boolean;
  hasActiveFilters: boolean;
}
