import { describe, expect, it } from 'vitest';

import { createRouter } from './router';
import type { RouteType } from './types';

const handler = () => new Response(null, { status: 204 });

const ROUTES: RouteType[] = [
  { method: 'POST', path: '/api/jobs/bulk', scope: 'workspace', handler },
  { method: 'GET', path: '/api/jobs/:id', scope: 'workspace', handler },
  { method: 'PUT', path: '/api/jobs/:id', scope: 'workspace', handler },
  { method: 'GET', path: '/api/health', scope: 'public', handler },
];

const match = (method: string, path: string) => {
  const url = new URL(`https://demo.test${path}`);

  return createRouter(ROUTES)(new Request(url, { method }), url);
};

describe('createRouter', () => {
  it('matches method and path and returns path params', () => {
    const result = match('PUT', '/api/jobs/job_42');

    expect(result.route).toBe(ROUTES[2]);
    expect(result.params).toEqual({ id: 'job_42' });
  });

  it('uses the first matching route, so specific paths win', () => {
    expect(match('POST', '/api/jobs/bulk').route).toBe(ROUTES[0]);
  });

  it('answers 405 for a known path with another method', () => {
    expect(() => match('DELETE', '/api/jobs/job_42')).toThrow(
      expect.objectContaining({ code: 'METHOD_NOT_ALLOWED', status: 405 }),
    );
  });

  it('answers 404 for an unknown path', () => {
    expect(() => match('GET', '/api/nothing')).toThrow(
      expect.objectContaining({ code: 'NOT_FOUND', status: 404 }),
    );
  });
});
