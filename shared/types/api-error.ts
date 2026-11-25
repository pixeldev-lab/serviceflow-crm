import type { API_ERROR_CODES } from '../constants/index.ts';
import type { ScheduleConflictInterface } from './schedule.ts';

export type ApiErrorCodeType = (typeof API_ERROR_CODES)[number];

export interface ApiErrorFieldInterface {
  path: string;
  message: string;
}

export interface ApiErrorBodyInterface {
  code: ApiErrorCodeType;
  message: string;
  fields?: ApiErrorFieldInterface[];
  /**
   * With `SCHEDULE_OVERLAP`: jobs of the crew that overlap, or for a bulk change the selected jobs
   * that would (`BulkScheduleConflictInterface`).
   */
  conflicts?: ScheduleConflictInterface[];
}

export interface ApiErrorResponseInterface {
  error: ApiErrorBodyInterface;
}
