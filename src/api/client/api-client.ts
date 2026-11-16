import { ApiRequestError } from './api-request-error';
import { NETWORK_ERROR_MESSAGE } from './constants';
import { buildQueryString, fillPath, toResponseError } from './helpers';
import type { ApiRequestOptionsInterface } from './types';

/** Typed JSON request to the Worker API. Throws ApiRequestError on any failure. */
export const apiRequest = async <ResponseType>(
  path: string,
  options: ApiRequestOptionsInterface = {},
): Promise<ResponseType> => {
  const { method = 'GET', pathParams, query, body, signal } = options;
  const url = `${fillPath(path, pathParams)}${buildQueryString(query)}`;
  let response: Response;

  try {
    response = await fetch(url, {
      method,
      signal,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    // Let TanStack Query see cancellations as aborts, not as failures.
    if (signal?.aborted) {
      throw error;
    }

    throw new ApiRequestError({ code: 'NETWORK_ERROR', message: NETWORK_ERROR_MESSAGE, status: 0 });
  }

  if (!response.ok) {
    throw await toResponseError(response);
  }

  if (response.status === 204) {
    return undefined as ResponseType;
  }

  return (await response.json()) as ResponseType;
};
