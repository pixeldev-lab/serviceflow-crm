import { isApiRequestError } from '@/api';

import { DEFAULT_ERROR_CONTENT, ERROR_CONTENT_BY_CODE } from './constants';
import type { ErrorContentInterface } from './types';

/** User-facing title and description for any error thrown by API calls. */
export const getErrorContent = (error: unknown): ErrorContentInterface => {
  if (!isApiRequestError(error)) {
    return DEFAULT_ERROR_CONTENT;
  }

  return ERROR_CONTENT_BY_CODE[error.code] ?? DEFAULT_ERROR_CONTENT;
};
