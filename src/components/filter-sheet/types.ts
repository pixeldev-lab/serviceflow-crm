import type { ReactNode } from 'react';

export type FilterSheetPlacementType = 'bottom' | 'right';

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
  /** From the bottom on phones (default), from the right next to a table or the board. */
  placement?: FilterSheetPlacementType;
}
