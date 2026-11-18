import { describe, expect, it } from 'vitest';

import { ApiRequestError } from '../client';
import { shouldRetryQuery } from './helpers';

const apiError = (code: ApiRequestError['code'], status: number) =>
  new ApiRequestError({ code, status, message: 'x' });

describe('shouldRetryQuery', () => {
  it('retries network and server errors up to the limit', () => {
    expect(shouldRetryQuery(0, apiError('NETWORK_ERROR', 0))).toBe(true);
    expect(shouldRetryQuery(1, apiError('INTERNAL_ERROR', 500))).toBe(true);
    expect(shouldRetryQuery(2, apiError('INTERNAL_ERROR', 500))).toBe(false);
  });

  it('never retries client errors and exhausted limits', () => {
    expect(shouldRetryQuery(0, apiError('NOT_FOUND', 404))).toBe(false);
    expect(shouldRetryQuery(0, apiError('CAPACITY_EXCEEDED', 503))).toBe(false);
    expect(shouldRetryQuery(0, apiError('RATE_LIMITED', 429))).toBe(false);
  });

  it('retries unknown failures', () => {
    expect(shouldRetryQuery(0, new Error('boom'))).toBe(true);
  });
});
