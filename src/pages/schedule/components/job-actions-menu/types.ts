import type { JobListItemInterface } from '@shared/types';

import type { JobHandlerType } from '../../types';

export type JobActionKeyType = 'move' | 'edit';

export interface JobActionsMenuPropsInterface {
  job: JobListItemInterface;
  onMoveRequest: JobHandlerType;
  /** Small button for grid cards; the regular size suits touch targets on mobile cards. */
  isCompact?: boolean;
  className?: string;
}
