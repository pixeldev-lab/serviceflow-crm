import type { ApiErrorCodeType, ApiErrorFieldInterface } from '@shared/types';

const STATUS_BY_CODE: Record<ApiErrorCodeType, number> = {
  BAD_REQUEST: 400,
  VALIDATION_ERROR: 422,
  NOT_FOUND: 404,
  CONFLICT: 409,
  METHOD_NOT_ALLOWED: 405,
  PAYLOAD_TOO_LARGE: 413,
  RATE_LIMITED: 429,
  CAPACITY_EXCEEDED: 503,
  INTERNAL_ERROR: 500,
};

/** An error that is safe to show to the client as is. */
export class ApiError extends Error {
  readonly code: ApiErrorCodeType;
  readonly status: number;
  readonly fields?: ApiErrorFieldInterface[];

  constructor(code: ApiErrorCodeType, message: string, fields?: ApiErrorFieldInterface[]) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = STATUS_BY_CODE[code];
    this.fields = fields;
  }
}
