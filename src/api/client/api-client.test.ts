import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiDownload, apiRequest } from './api-client';
import { ApiRequestError } from './api-request-error';
import { NETWORK_ERROR_MESSAGE, UNEXPECTED_ERROR_MESSAGE } from './constants';

const stubFetch = (response: Response | Error) => {
  const fetchMock = vi.fn(() =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  );

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
};

describe('apiRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fills path params, builds the query and sends JSON', async () => {
    const fetchMock = stubFetch(Response.json({ ok: true }));

    await expect(
      apiRequest('/api/jobs/:id/status', {
        method: 'POST',
        pathParams: { id: 'job 1' },
        query: { status: ['new', 'scheduled'], search: '' },
        body: { status: 'scheduled' },
      }),
    ).resolves.toEqual({ ok: true });

    expect(fetchMock).toHaveBeenCalledWith('/api/jobs/job%201/status?status=new%2Cscheduled', {
      method: 'POST',
      signal: undefined,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: '{"status":"scheduled"}',
    });
  });

  it('sends form data as is, without a JSON content type', async () => {
    const fetchMock = stubFetch(Response.json({ ok: true }));
    const form = new FormData();
    form.set('group', 'before');

    await apiRequest('/api/jobs/:id/photos', {
      method: 'POST',
      pathParams: { id: 'job_1' },
      body: form,
    });

    expect(fetchMock).toHaveBeenCalledWith('/api/jobs/job_1/photos', {
      method: 'POST',
      signal: undefined,
      credentials: 'same-origin',
      headers: undefined,
      body: form,
    });
  });

  it('keeps code, message and field errors of an API error', async () => {
    stubFetch(
      Response.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Check the form',
            fields: [{ path: 'name', message: 'Name is taken' }],
          },
        },
        { status: 422 },
      ),
    );

    const error = await apiRequest('/api/services').catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 422,
      message: 'Check the form',
      fields: [{ path: 'name', message: 'Name is taken' }],
    });
  });

  it('turns a non-JSON failure into an internal error', async () => {
    stubFetch(new Response('<html>Bad gateway</html>', { status: 502 }));

    await expect(apiRequest('/api/jobs')).rejects.toMatchObject({
      code: 'INTERNAL_ERROR',
      status: 502,
      message: UNEXPECTED_ERROR_MESSAGE,
    });
  });

  it('reports a failed connection as a network error', async () => {
    stubFetch(new TypeError('Failed to fetch'));

    await expect(apiRequest('/api/jobs')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      status: 0,
      message: NETWORK_ERROR_MESSAGE,
    });
  });

  it('rethrows an abort as is, so queries see a cancellation', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('Aborted', 'AbortError');

    controller.abort();
    stubFetch(abortError);

    await expect(apiRequest('/api/jobs', { signal: controller.signal })).rejects.toBe(abortError);
  });

  it('returns undefined for 204 No Content', async () => {
    stubFetch(new Response(null, { status: 204 }));

    await expect(apiRequest('/api/workspace/reset', { method: 'POST' })).resolves.toBeUndefined();
  });

  it('fails loudly on a missing path param', async () => {
    await expect(apiRequest('/api/jobs/:id')).rejects.toThrow('Missing path param "id"');
  });
});

describe('apiDownload', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the file with the name from Content-Disposition', async () => {
    const fetchMock = stubFetch(
      new Response('Name\r\n', {
        headers: { 'Content-Disposition': 'attachment; filename="jobs-2026-11-19.csv"' },
      }),
    );

    const file = await apiDownload('/api/jobs/export', { query: { status: ['new'] } });

    expect(fetchMock.mock.calls[0]).toEqual([
      '/api/jobs/export?status=new',
      expect.objectContaining({ method: 'GET' }),
    ]);
    expect(file.fileName).toBe('jobs-2026-11-19.csv');
    await expect(file.blob.text()).resolves.toBe('Name\r\n');
  });

  it('throws the API error instead of saving an error body', async () => {
    stubFetch(
      Response.json({ error: { code: 'RATE_LIMITED', message: 'Slow down.' } }, { status: 429 }),
    );

    await expect(apiDownload('/api/jobs/export')).rejects.toMatchObject({
      code: 'RATE_LIMITED',
      message: 'Slow down.',
    });
  });
});
