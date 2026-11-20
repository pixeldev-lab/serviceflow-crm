import { toSearchParams } from '@shared/helpers';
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

export const buildQueryString = (query: QueryParamsType = {}): string => {
  const queryString = toSearchParams(query).toString();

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
      conflicts: body.error.conflicts,
    });
  }

  return new ApiRequestError({
    code: 'INTERNAL_ERROR',
    message: UNEXPECTED_ERROR_MESSAGE,
    status: response.status,
  });
};

/** `attachment; filename="jobs-2026-11-19.csv"` → `jobs-2026-11-19.csv`. */
export const getAttachmentFileName = (headers: Headers): string | null =>
  /filename="([^"]+)"/.exec(headers.get('Content-Disposition') ?? '')?.[1] ?? null;
