import type { JobListItemInterface, JobStatusType, TeamInterface } from '@shared/types';
import type { ReactNode } from 'react';

import type { JobsBoardFiltersType } from '@/api';

export interface JobsBoardPropsInterface {
  filters: JobsBoardFiltersType;
  team: TeamInterface | undefined;
  /** Shown instead of the columns when no job matches. */
  emptyState: ReactNode;
}

export type JobHandlerType = (job: JobListItemInterface) => void;

export type JobStatusHandlerType = (job: JobListItemInterface, status: JobStatusType) => void;

/** `data` of a draggable card. */
export interface DraggedJobDataInterface {
  job: JobListItemInterface;
}

/** `data` of a droppable column. */
export interface BoardColumnDataInterface {
  status: JobStatusType;
}

/**
 * What a drop on a column does: nothing (its own column), explains why it is not allowed, asks
 * for a crew first, asks to confirm a final status, or changes the status right away.
 */
export type DropActionType = 'none' | 'blocked' | 'choose_crew' | 'confirm' | 'change';
