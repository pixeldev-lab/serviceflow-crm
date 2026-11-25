import { WORKSPACE_ID_HEADER } from '@shared/constants';

import { ApiRequestError } from './api-request-error';
import { DEFAULT_DOWNLOAD_FILE_NAME, NETWORK_ERROR_MESSAGE } from './constants';
import { buildQueryString, fillPath, getAttachmentFileName, toResponseError } from './helpers';
import type { ApiRequestOptionsInterface, DownloadedFileInterface } from './types';
import { getSessionWorkspaceId, reportRequestError } from './workspace-session';

/** Sends the request; throws ApiRequestError on network failures and error responses. */
const sendRequest = async (
  path: string,
  options: ApiRequestOptionsInterface,
): Promise<Response> => {
  const { method = 'GET', pathParams, query, body, signal } = options;
  const url = `${fillPath(path, pathParams)}${buildQueryString(query)}`;
  const hasBody = body !== undefined;
  const workspaceId = getSessionWorkspaceId();
  let response: Response;

  try {
    response = await fetch(url, {
      method,
      signal,
      credentials: 'same-origin',
      headers: {
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...(workspaceId ? { [WORKSPACE_ID_HEADER]: workspaceId } : {}),
      },
      body: hasBody ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    // Let TanStack Query see cancellations as aborts, not as failures.
    if (signal?.aborted) {
      throw error;
    }

    throw new ApiRequestError({ code: 'NETWORK_ERROR', message: NETWORK_ERROR_MESSAGE, status: 0 });
  }

  if (!response.ok) {
    const error = await toResponseError(response);

    reportRequestError(error, workspaceId);
    throw error;
  }

  return response;
};

/** Typed JSON request to the Worker API. Throws ApiRequestError on any failure. */
export const apiRequest = async <ResponseType>(
  path: string,
  options: ApiRequestOptionsInterface = {},
): Promise<ResponseType> => {
  const response = await sendRequest(path, options);

  if (response.status === 204) {
    return undefined as ResponseType;
  }

  return (await response.json()) as ResponseType;
};

/** A file from the API (e.g. a CSV export) with the name from `Content-Disposition`. */
export const apiDownload = async (
  path: string,
  options: ApiRequestOptionsInterface = {},
): Promise<DownloadedFileInterface> => {
  const response = await sendRequest(path, options);

  return {
    blob: await response.blob(),
    fileName: getAttachmentFileName(response.headers) ?? DEFAULT_DOWNLOAD_FILE_NAME,
  };
};
