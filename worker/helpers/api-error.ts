import type {
  ApiErrorCodeType,
  ApiErrorFieldInterface,
  ScheduleConflictInterface,
} from '@shared/types';

const STATUS_BY_CODE: Record<ApiErrorCodeType, number> = {
  BAD_REQUEST: 400,
  VALIDATION_ERROR: 422,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SCHEDULE_OVERLAP: 409,
  METHOD_NOT_ALLOWED: 405,
  PAYLOAD_TOO_LARGE: 413,
  RATE_LIMITED: 429,
  CAPACITY_EXCEEDED: 503,
  WORKSPACE_EXPIRED: 410,
  INTERNAL_ERROR: 500,
};

/** An error that is safe to show to the client as is. */
export class ApiError extends Error {
  readonly code: ApiErrorCodeType;
  readonly status: number;
  readonly fields?: ApiErrorFieldInterface[];
  readonly conflicts?: ScheduleConflictInterface[];

  constructor(
    code: ApiErrorCodeType,
    message: string,
    fields?: ApiErrorFieldInterface[],
    conflicts?: ScheduleConflictInterface[],
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = STATUS_BY_CODE[code];
    this.fields = fields;
    this.conflicts = conflicts;
  }
}
