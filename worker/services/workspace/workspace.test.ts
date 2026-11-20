import { beforeEach, describe, expect, it, vi } from 'vitest';

import { deleteExpiredWorkspaces, resetWorkspace } from './workspace';

vi.mock('../photos', () => ({
  getWorkspacePhotoKeys: vi.fn(),
  deletePhotoKeys: vi.fn(),
}));

const { deletePhotoKeys, getWorkspacePhotoKeys } = await import('../photos');

/** D1 stand-in: lists the given expired workspaces, records the order of batches. */
const createFakeDb = (expiredIds: string[], events: string[]) => {
  const prepare = () => {
    const statement = {
      bind: () => statement,
      first: async () => ({ count: 1 }),
      all: async () => ({ results: expiredIds.map((id) => ({ id })) }),
    };

    return statement;
  };

  // Only the methods the service calls are implemented.
  return {
    prepare,
    batch: async () => {
      events.push('data deleted');
      return [];
    },
  } as unknown as D1Database;
};

const bucket = {} as R2Bucket;
let events: string[] = [];

beforeEach(() => {
  events = [];
  vi.mocked(getWorkspacePhotoKeys).mockImplementation(async (_db, id) => {
    events.push(`keys read ${id}`);
    return [`ws/${id}/pho_1.webp`];
  });
  vi.mocked(deletePhotoKeys).mockImplementation(async (_db, _bucket, keys) => {
    events.push(`files deleted ${keys.join(',')}`);
  });
});

describe('workspace photo cleanup', () => {
  it('reads the upload keys before a reset replaces the data, then deletes the files', async () => {
    await resetWorkspace(createFakeDb([], events), bucket, 'ws_1');

    expect(events).toEqual(['keys read ws_1', 'data deleted', 'files deleted ws/ws_1/pho_1.webp']);
  });

  it('deletes the uploads of every expired workspace', async () => {
    const count = await deleteExpiredWorkspaces(createFakeDb(['ws_1', 'ws_2'], events), bucket);

    expect(count).toBe(2);
    expect(events).toEqual([
      'keys read ws_1',
      'data deleted',
      'files deleted ws/ws_1/pho_1.webp',
      'keys read ws_2',
      'data deleted',
      'files deleted ws/ws_2/pho_1.webp',
    ]);
  });
});
