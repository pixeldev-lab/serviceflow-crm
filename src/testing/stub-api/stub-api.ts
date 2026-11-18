import { vi } from 'vitest';

import { apiErrorResponse, toPathPattern, toRequest } from './helpers';
import type { ApiStubRequestInterface, ApiStubRoutesType } from './types';

/**
 * Replaces `fetch` with a tiny in-memory API. Unknown requests answer 404 and are kept in
 * `unhandled`, so a test can check that the page called only what it expected.
 */
export const stubApi = (routes: ApiStubRoutesType) => {
  const compiled = Object.entries(routes).map(([key, handler]) => {
    const [method = 'GET', path = ''] = key.split(' ');

    return { method, pattern: toPathPattern(path), handler };
  });
  const requests: ApiStubRequestInterface[] = [];
  const unhandled: string[] = [];

  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = await toRequest(input, init);

    for (const { method, pattern, handler } of compiled) {
      const match = method === request.method ? pattern.exec(request.path) : null;

      if (match) {
        const stubRequest = { ...request, pathParams: { ...match.groups } };

        requests.push(stubRequest);
        const result = await handler(stubRequest);

        return result instanceof Response ? result : Response.json(result);
      }
    }

    unhandled.push(`${request.method} ${request.path}`);

    return apiErrorResponse(404, 'NOT_FOUND', 'Not found.');
  });

  return {
    requests,
    unhandled,
    /** Requests sent to `METHOD /path` (exact path, params filled). */
    find: (method: string, path: string) =>
      requests.filter((request) => request.method === method && request.path === path),
  };
};
