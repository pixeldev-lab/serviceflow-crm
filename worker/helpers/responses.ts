import type { ApiErrorResponseInterface } from '@shared/types';

import type { ApiError } from './api-error';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export const jsonResponse = (data: unknown, init: ResponseInit = {}): Response =>
  Response.json(data, {
    ...init,
    headers: { ...NO_STORE_HEADERS, ...init.headers },
  });

export const errorResponse = (error: ApiError): Response => {
  const body: ApiErrorResponseInterface = {
    error: {
      code: error.code,
      message: error.message,
      ...(error.fields ? { fields: error.fields } : {}),
    },
  };

  return jsonResponse(body, { status: error.status });
};
