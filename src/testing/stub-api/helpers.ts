import type { ApiErrorCodeType, ApiErrorFieldInterface } from '@shared/types';

import type { ApiStubRequestInterface } from './types';

/** `/api/clients/:id` → a regexp with named groups for the params. */
export const toPathPattern = (path: string): RegExp =>
  new RegExp(`^${path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`);

export const toRequest = async (
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Omit<ApiStubRequestInterface, 'pathParams'>> => {
  const url = new URL(String(input), 'http://localhost');
  const text = typeof init.body === 'string' ? init.body : '';

  return {
    method: init.method ?? 'GET',
    path: url.pathname,
    query: url.searchParams,
    body: text ? (JSON.parse(text) as unknown) : undefined,
  };
};

/** The error body the Worker sends. */
export const apiErrorResponse = (
  status: number,
  code: ApiErrorCodeType,
  message: string,
  fields?: ApiErrorFieldInterface[],
) => Response.json({ error: { code, message, fields } }, { status });
