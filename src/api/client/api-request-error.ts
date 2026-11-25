import type { ApiErrorFieldInterface, ScheduleConflictInterface } from '@shared/types';

import type { ApiRequestErrorCodeType, ApiRequestErrorOptionsInterface } from './types';

/** Every failed API call is normalized to this error, so UI code handles one shape. */
export class ApiRequestError extends Error {
  readonly code: ApiRequestErrorCodeType;
  readonly status: number;
  readonly fields: ApiErrorFieldInterface[];
  /** Overlapping jobs of the crew, with `SCHEDULE_OVERLAP`. */
  readonly conflicts: ScheduleConflictInterface[];

  constructor(options: ApiRequestErrorOptionsInterface) {
    super(options.message);
    this.name = 'ApiRequestError';
    this.code = options.code;
    this.status = options.status;
    this.fields = options.fields ?? [];
    this.conflicts = options.conflicts ?? [];
  }
}

export const isApiRequestError = (error: unknown): error is ApiRequestError =>
  error instanceof ApiRequestError;

/** The visitor's workspace is gone; the app shows one screen for it (see workspace-session). */
export const isWorkspaceExpiredError = (error: unknown): error is ApiRequestError =>
  isApiRequestError(error) && error.code === 'WORKSPACE_EXPIRED';

/** The crew already has jobs at this time; the request may be sent again with `allowOverlap`. */
export const isScheduleOverlapError = (error: unknown): error is ApiRequestError =>
  isApiRequestError(error) && error.code === 'SCHEDULE_OVERLAP';
