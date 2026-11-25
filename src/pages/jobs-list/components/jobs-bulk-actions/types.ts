import type { JobsBulkInputType } from '@shared/schemas';
import type { TeamInterface } from '@shared/types';

export interface JobsBulkActionsPropsInterface {
  jobIds: string[];
  team: TeamInterface | undefined;
  /** Called after an action finished, e.g. to clear the selection. */
  onDone: () => void;
  /** Compact buttons for the mobile bar. */
  isCompact?: boolean;
}

export type AssignCrewInputType = Extract<JobsBulkInputType, { action: 'assign_crew' }>;
