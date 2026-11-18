import type { JobListItemInterface } from '@shared/types';

export interface TodayJobsCardPropsInterface {
  jobs: JobListItemInterface[];
  today: string;
}
