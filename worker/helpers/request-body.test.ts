import { z } from 'zod';
import { describe, expect, it } from 'vitest';

import { MAX_BODY_BYTES } from '../constants';
import { ApiError } from './api-error';
import { parseJsonBody } from './request-body';

const schema = z.object({ name: z.string().min(2, 'Enter a name') });

const post = (body: string, headers: Record<string, string> = {}) =>
  new Request('https://demo.test/api/services', { method: 'POST', body, headers });

const getError = (request: Request) =>
  parseJsonBody(request, schema).then(
    () => null,
    (error: unknown) => error,
  );

describe('parseJsonBody', () => {
  it('returns the parsed data', async () => {
    await expect(parseJsonBody(post('{"name":"Mowing"}'), schema)).resolves.toEqual({
      name: 'Mowing',
    });
  });

  it('reports field errors with dotted paths', async () => {
    const error = await getError(post('{"name":"M"}'));

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 422,
      fields: [{ path: 'name', message: 'Enter a name' }],
    });
  });

  it('refuses invalid JSON', async () => {
    await expect(getError(post('{name:'))).resolves.toMatchObject({
      code: 'BAD_REQUEST',
      status: 400,
    });
  });

  it('refuses a body over the limit, declared or real', async () => {
    const large = JSON.stringify({ name: 'x'.repeat(MAX_BODY_BYTES) });

    await expect(
      getError(post('{}', { 'Content-Length': String(MAX_BODY_BYTES + 1) })),
    ).resolves.toMatchObject({ code: 'PAYLOAD_TOO_LARGE', status: 413 });
    await expect(getError(post(large))).resolves.toMatchObject({ code: 'PAYLOAD_TOO_LARGE' });
  });
});
