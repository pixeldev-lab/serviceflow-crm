import { describe, expect, it, vi } from 'vitest';

import { deleteExpiredWorkspaces, resetWorkspace } from './workspace';

vi.mock('../photos', () => ({ deleteWorkspacePhotos: vi.fn(async () => undefined) }));

const { deleteWorkspacePhotos } = await import('../photos');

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
      events.push('batch');
      return [];
    },
  } as unknown as D1Database;
};

const bucket = {} as R2Bucket;

describe('workspace photo cleanup', () => {
  it('deletes the uploads after the data of a reset workspace is replaced', async () => {
    const events: string[] = [];
    vi.mocked(deleteWorkspacePhotos).mockImplementation(async (_bucket, id) => {
      events.push(`photos ${id}`);
    });

    await resetWorkspace(createFakeDb([], events), bucket, 'ws_1');

    expect(events).toEqual(['batch', 'photos ws_1']);
  });

  it('deletes the uploads of every expired workspace', async () => {
    const events: string[] = [];
    vi.mocked(deleteWorkspacePhotos).mockImplementation(async (_bucket, id) => {
      events.push(`photos ${id}`);
    });

    const count = await deleteExpiredWorkspaces(createFakeDb(['ws_1', 'ws_2'], events), bucket);

    expect(count).toBe(2);
    expect(events).toEqual(['batch', 'photos ws_1', 'batch', 'photos ws_2']);
  });
});
