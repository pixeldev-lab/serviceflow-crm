import type { ReactNode } from 'react';

export type FilterSheetPlacementType = 'bottom' | 'right';

export interface FilterSheetPropsInterface {
  open: boolean;
  onClose: () => void;
  /** Filter fields. Changes apply right away, so the list behind updates live. */
  children: ReactNode;
  onReset: () => void;
  /** Results for the current filters; null while they are loading. */
  resultCount: number | null;
  hasActiveFilters: boolean;
  /** From the bottom on phones (default), from the right next to a table or the board. */
  placement?: FilterSheetPlacementType;
}
