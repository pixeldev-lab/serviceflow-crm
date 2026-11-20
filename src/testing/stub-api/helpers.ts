import type {
  ApiErrorCodeType,
  ApiErrorFieldInterface,
  ScheduleConflictInterface,
} from '@shared/types';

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
  // Multipart uploads stay a FormData, so a test can read the fields and files.
  const body = init.body instanceof FormData ? init.body : undefined;

  return {
    method: init.method ?? 'GET',
    path: url.pathname,
    query: url.searchParams,
    body: text ? (JSON.parse(text) as unknown) : body,
  };
};

/** The error body the Worker sends. */
export const apiErrorResponse = (
  status: number,
  code: ApiErrorCodeType,
  message: string,
  fields?: ApiErrorFieldInterface[],
) => Response.json({ error: { code, message, fields } }, { status });

/** 409 `SCHEDULE_OVERLAP` with the crew's overlapping jobs, as the Worker sends it. */
export const scheduleOverlapResponse = (conflicts: ScheduleConflictInterface[]) =>
  Response.json(
    {
      error: {
        code: 'SCHEDULE_OVERLAP',
        message: 'The crew already has a job at this time.',
        conflicts,
      },
    },
    { status: 409 },
  );
