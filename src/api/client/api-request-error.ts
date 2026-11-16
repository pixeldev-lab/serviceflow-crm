import type { ApiErrorFieldInterface } from '@shared/types';

import type { ApiRequestErrorCodeType, ApiRequestErrorOptionsInterface } from './types';

/** Every failed API call is normalized to this error, so UI code handles one shape. */
export class ApiRequestError extends Error {
  readonly code: ApiRequestErrorCodeType;
  readonly status: number;
  readonly fields: ApiErrorFieldInterface[];

  constructor(options: ApiRequestErrorOptionsInterface) {
    super(options.message);
    this.name = 'ApiRequestError';
    this.code = options.code;
    this.status = options.status;
    this.fields = options.fields ?? [];
  }
}

export const isApiRequestError = (error: unknown): error is ApiRequestError =>
  error instanceof ApiRequestError;
