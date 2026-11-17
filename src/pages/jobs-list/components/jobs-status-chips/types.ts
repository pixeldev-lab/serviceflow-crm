import type { JobStatusType } from '@shared/types';

export interface JobsStatusChipsPropsInterface {
  value: JobStatusType[];
  onChange: (status: JobStatusType[]) => void;
}
