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
  /** Jobs of the crew that overlap, with `SCHEDULE_OVERLAP`. */
  conflicts?: ScheduleConflictInterface[];
}

export interface ApiErrorResponseInterface {
  error: ApiErrorBodyInterface;
}
