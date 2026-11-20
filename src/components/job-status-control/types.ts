import type { JobStatusType } from '@shared/types';
import type { MenuProps } from 'antd';
import type { ReactElement } from 'react';

export type StatusMenuItemsType = NonNullable<MenuProps['items']>;

export interface JobStatusControlPropsInterface {
  jobId: string;
  status: JobStatusType;
  hasCrew: boolean;
  /** Transitions offered elsewhere (e.g. the job page's primary next step). */
  excludedStatuses?: readonly JobStatusType[];
  /**
   * A custom trigger (a button) instead of the status tag. With it, the menu gets a
   * "Change status" title and nothing renders when no transition is left.
   */
  trigger?: ReactElement;
}
