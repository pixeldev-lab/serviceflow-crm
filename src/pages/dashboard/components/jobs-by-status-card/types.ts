import type { DashboardJobStatusCountInterface } from '@shared/types';

export interface JobsByStatusCardPropsInterface {
  statuses: DashboardJobStatusCountInterface[];
  today: string;
}
