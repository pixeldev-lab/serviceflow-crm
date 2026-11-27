import type { JobStatusType } from '@shared/types';

export interface JobsStatusChipsPropsInterface {
  value: JobStatusType[];
  onChange: (status: JobStatusType[]) => void;
}

export interface ChipSpanInterface {
  left: number;
  width: number;
}

export interface RowViewInterface {
  scrollLeft: number;
  width: number;
  /** Room kept beside the chip: the row's side padding. */
  edge: number;
}
