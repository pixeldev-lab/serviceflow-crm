import type { ApiErrorResponseInterface } from '@shared/types';

import { ApiRequestError } from './api-request-error';
import { UNEXPECTED_ERROR_MESSAGE } from './constants';
import type { PathParamsType, QueryParamsType } from './types';

/** Fills `:param` segments, e.g. `/api/jobs/:id` → `/api/jobs/job_0001`. */
export const fillPath = (path: string, params: PathParamsType = {}): string =>
  path.replace(/:(\w+)/g, (_, name: string) => {
    const value = params[name];

    if (value === undefined) {
      throw new Error(`Missing path param "${name}" for ${path}`);
    }

    return encodeURIComponent(value);
  });

/** Arrays become comma-separated values; empty values are skipped to keep URLs short. */
export const buildQueryString = (query: QueryParamsType = {}): string => {
  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    if (Array.isArray(value)) {
      if (value.length > 0) {
        searchParams.set(key, value.join(','));
      }

      return;
    }

    searchParams.set(key, String(value));
  });

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : '';
};

const isApiErrorResponse = (value: unknown): value is ApiErrorResponseInterface =>
  typeof value === 'object' &&
  value !== null &&
  'error' in value &&
  typeof value.error === 'object' &&
  value.error !== null &&
  'code' in value.error &&
  'message' in value.error;

export const toResponseError = async (response: Response): Promise<ApiRequestError> => {
  const body: unknown = await response.json().catch(() => null);

  if (isApiErrorResponse(body)) {
    return new ApiRequestError({
      code: body.error.code,
      message: body.error.message,
      status: response.status,
      fields: body.error.fields,
    });
  }

  return new ApiRequestError({
    code: 'INTERNAL_ERROR',
    message: UNEXPECTED_ERROR_MESSAGE,
    status: response.status,
  });
};
