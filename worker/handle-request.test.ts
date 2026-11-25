import { WORKSPACE_ID_HEADER } from '@shared/constants';
import type { WorkspaceInterface } from '@shared/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { handleRequest } from './handle-request';
import { createSqliteD1 } from './testing';

const START = new Date('2026-11-24T10:00:00Z');
const OTHER_WORKSPACE_ID = '00000000-0000-4000-8000-000000000000';

let d1 = createSqliteD1();

const send = (method: string, path: string, headers: Record<string, string> = {}) =>
  handleRequest(new Request(`https://demo.test${path}`, { method, headers }), {
    DB: d1.db,
  } as Env);

const toCookie = (id: string) => ({ Cookie: `sf_workspace=${id}` });

const open = async (headers?: Record<string, string>) =>
  (await (await send('GET', '/api/workspace', headers)).json()) as WorkspaceInterface;

const countWorkspaces = () =>
  (d1.sqlite.prepare('SELECT COUNT(*) AS count FROM workspaces').get() as { count: number }).count;

const wait = (minutes: number) => {
  vi.setSystemTime(Date.now() + minutes * 60_000);
};

const expectExpired = async (response: Response) => {
  expect(response.status).toBe(410);
  expect(await response.json()).toMatchObject({ error: { code: 'WORKSPACE_EXPIRED' } });
  expect(response.headers.get('Set-Cookie')).toBeNull();
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: START });
  d1 = createSqliteD1();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('GET /api/workspace', () => {
  it('creates a workspace with a cookie that ends with it', async () => {
    const response = await send('GET', '/api/workspace');
    const { id } = (await response.json()) as WorkspaceInterface;

    expect(response.headers.get('Set-Cookie')).toBe(
      `sf_workspace=${id}; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=Lax`,
    );
    expect(countWorkspaces()).toBe(1);
  });

  it('returns the same workspace without extending it', async () => {
    const { id, createdAt } = await open();
    wait(23 * 60);
    const response = await send('GET', '/api/workspace', toCookie(id));

    expect(await response.json()).toEqual({ id, createdAt, isNew: false });
    expect(response.headers.get('Set-Cookie')).toBeNull();
    expect(countWorkspaces()).toBe(1);
  });

  it('replaces an expired workspace, also one the cron has not deleted yet', async () => {
    const { id } = await open();
    wait(24 * 60 + 1);
    const next = await open(toCookie(id));

    expect(next.id).not.toBe(id);
    expect(next.isNew).toBe(true);
  });
});

describe('workspace requests', () => {
  it('answer until the 24 hours are over, then refuse without creating anything', async () => {
    const { id } = await open();
    wait(24 * 60);
    expect((await send('GET', '/api/team', toCookie(id))).status).toBe(200);

    wait(1);
    await expectExpired(await send('GET', '/api/team', toCookie(id)));
    expect(countWorkspaces()).toBe(1);
  });

  it.each([
    ['no cookie', {}],
    ['an unknown workspace', toCookie(OTHER_WORKSPACE_ID)],
    ['a broken cookie', toCookie('x')],
  ])('refuse %s without creating anything', async (_name, headers) => {
    await expectExpired(await send('GET', '/api/team', headers));
    await expectExpired(await send('POST', '/api/workspace/reset', headers));
    expect(countWorkspaces()).toBe(0);
  });

  it('refuse a page that was opened with another workspace', async () => {
    const { id } = await open();
    const fromPage = (pageId: string) => ({ ...toCookie(id), [WORKSPACE_ID_HEADER]: pageId });

    await expectExpired(await send('GET', '/api/team', fromPage(OTHER_WORKSPACE_ID)));
    await expectExpired(await send('POST', '/api/workspace/reset', fromPage(OTHER_WORKSPACE_ID)));
    expect((await send('GET', '/api/team', fromPage(id))).status).toBe(200);
  });
});

describe('POST /api/workspace/reset', () => {
  it('starts the 24 hours of the same workspace and its cookie again', async () => {
    const { id } = await open();
    wait(20 * 60);
    const response = await send('POST', '/api/workspace/reset', toCookie(id));

    expect(await response.json()).toEqual({
      id,
      createdAt: '2026-11-25T06:00:00Z',
      isNew: false,
    });
    expect(response.headers.get('Set-Cookie')).toContain(
      `sf_workspace=${id}; Path=/; Max-Age=86400`,
    );

    wait(23 * 60);
    expect((await send('GET', '/api/team', toCookie(id))).status).toBe(200);
    wait(61);
    await expectExpired(await send('GET', '/api/team', toCookie(id)));
  });
});
