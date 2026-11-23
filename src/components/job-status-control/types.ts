import type { JobStatusType } from '@shared/types';
import type { MenuProps } from 'antd';

export type StatusMenuItemsType = NonNullable<MenuProps['items']>;

export interface JobStatusControlPropsInterface {
  jobId: string;
  status: JobStatusType;
  hasCrew: boolean;
  /** Transitions offered elsewhere (the job page's primary next-step button). */
  excludedStatuses?: readonly JobStatusType[];
  /** "Scheduled" was chosen for a job without a crew: the caller asks for the crew and the day. */
  onScheduleRequest: VoidFunction;
  /** Called when a status is chosen, before it is saved. */
  onStatusChange?: (status: JobStatusType) => void;
}
