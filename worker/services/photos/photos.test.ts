import type { JobPhotosInterface, JobStatusType } from '@shared/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as JobsModule from '../jobs';
import { addJobPhoto, deleteJobPhoto, getPhotoResponse } from './photos';

vi.mock('../jobs', async (importOriginal) => ({
  ...(await importOriginal<typeof JobsModule>()),
  getJobDetails: vi.fn(async () => ({ job: { id: 'job_1' } })),
}));

interface FakeDbOptionsInterface {
  status?: JobStatusType;
  photos?: JobPhotosInterface;
  uploadedCounts?: [number, number];
  /** Rows changed by the guarded photo update (0 = another request changed the photos). */
  updateChanges?: number;
  rateLimitCount?: number;
  /** False: the R2 budget reservation changes no row (budget used up). */
  isBudgetLeft?: boolean;
}

const EMPTY_PHOTOS: JobPhotosInterface = { before: [], after: [] };

const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 0]);
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** D1 stand-in: answers the job, count and rate-limit reads, records the photo updates. */
const createFakeDb = (options: FakeDbOptionsInterface = {}) => {
  const updates: unknown[][] = [];
  const prepare = (sql: string) => {
    let params: unknown[] = [];
    const statement = {
      bind: (...values: unknown[]) => {
        params = values;
        return statement;
      },
      first: async () => {
        if (sql.includes('FROM jobs')) {
          return {
            status: options.status ?? 'in_progress',
            photos: JSON.stringify(options.photos ?? EMPTY_PHOTOS),
          };
        }

        return { count: options.rateLimitCount ?? 1 };
      },
      all: async () => ({
        results: (options.uploadedCounts ?? [0, 0]).map((count) => ({ count })),
      }),
      run: async () => {
        updates.push(params);
        return { meta: { changes: options.updateChanges ?? 1 } };
      },
    };

    return statement;
  };

  const batches: string[][] = [];
  // Usage counters (reserve, record): the reservation is the third statement.
  const batch = async (statements: unknown[]) => {
    batches.push(statements.map(() => 'statement'));

    return statements.map((_statement, index) => ({
      meta: { changes: index === 2 && options.isBudgetLeft === false ? 0 : 1 },
    }));
  };

  // Only the methods the service calls are implemented.
  return { db: { prepare, batch } as unknown as D1Database, updates, batches };
};

/** R2 stand-in with the keys it holds. */
const createFakeBucket = (initialKeys: string[] = []) => {
  const keys = new Set(initialKeys);
  const listCalls: (string | undefined)[] = [];
  const bucket = {
    put: vi.fn(async (key: string) => {
      keys.add(key);
    }),
    delete: vi.fn(async (value: string | string[]) => {
      for (const key of Array.isArray(value) ? value : [value]) {
        keys.delete(key);
      }
    }),
    get: vi.fn(async (key: string) =>
      keys.has(key)
        ? {
            body: 'image',
            httpEtag: '"etag"',
            writeHttpMetadata: (headers: Headers) => headers.set('Content-Type', 'image/webp'),
          }
        : null,
    ),
    // Two keys per page, so paging is exercised.
    list: vi.fn(async ({ prefix, cursor }: { prefix: string; cursor?: string }) => {
      listCalls.push(cursor);
      // The cursor is the last key of the previous page (R2's own is opaque).
      const matching = [...keys]
        .filter((key) => key.startsWith(prefix) && (!cursor || key > cursor))
        .sort();
      const page = matching.slice(0, 2);

      return {
        objects: page.map((key) => ({ key })),
        truncated: matching.length > 2,
        cursor: page.at(-1),
      };
    }),
  };

  return { bucket: bucket as unknown as R2Bucket, keys, listCalls, mock: bucket };
};

const createUploadRequest = (group: string, photo = WEBP, thumb = WEBP) => {
  const form = new FormData();
  form.set('group', group);
  form.set('photo', new File([photo], 'photo.webp'));
  form.set('thumb', new File([thumb], 'thumb.webp'));

  return new Request('http://localhost/api/jobs/job_1/photos', { method: 'POST', body: form });
};

const savedPhotos = (updates: unknown[][]) => JSON.parse(updates[0][2] as string);

describe('addJobPhoto', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('stores both files under the workspace prefix and appends the photo to the group', async () => {
    const { db, updates } = createFakeDb();
    const { bucket, keys } = createFakeBucket();

    await addJobPhoto({ db, bucket }, createUploadRequest('after', JPEG, JPEG), 'ws_1', 'job_1');

    const [photo] = savedPhotos(updates).after;
    expect(photo.id).toMatch(/^pho_[0-9a-f]{12}$/);
    expect(photo.src).toBe(`/api/photos/${photo.id}.jpg`);
    expect(photo.thumb).toBe(`/api/photos/${photo.id}-thumb.jpg`);
    expect([...keys].sort()).toEqual([`ws/ws_1/${photo.id}-thumb.jpg`, `ws/ws_1/${photo.id}.jpg`]);
    // The update is guarded by the photos that were read.
    expect(updates[0].slice(0, 2)).toEqual(['ws_1', 'job_1']);
    expect(updates[0][3]).toBe(JSON.stringify(EMPTY_PHOTOS));
  });

  it('refuses files that are not JPEG or WebP by their first bytes', async () => {
    const { db, updates } = createFakeDb();
    const { bucket, keys } = createFakeBucket();

    await expect(
      addJobPhoto({ db, bucket }, createUploadRequest('before', PNG), 'ws_1', 'job_1'),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR', fields: [{ path: 'photo' }] });
    expect(keys.size).toBe(0);
    expect(updates).toHaveLength(0);
  });

  it('refuses a thumbnail over its size limit', async () => {
    const { db } = createFakeDb();
    const { bucket } = createFakeBucket();
    const largeThumb = new Uint8Array(101 * 1024);
    largeThumb.set(WEBP);

    await expect(
      addJobPhoto({ db, bucket }, createUploadRequest('before', WEBP, largeThumb), 'ws_1', 'job_1'),
    ).rejects.toMatchObject({ code: 'PAYLOAD_TOO_LARGE' });
  });

  it('refuses after photos before the job is in progress', async () => {
    const { db } = createFakeDb({ status: 'scheduled' });
    const { bucket, keys } = createFakeBucket();

    await expect(
      addJobPhoto({ db, bucket }, createUploadRequest('after'), 'ws_1', 'job_1'),
    ).rejects.toMatchObject({
      code: 'CONFLICT',
      message: 'After photos can be added once the job is in progress.',
    });
    expect(keys.size).toBe(0);
  });

  it('refuses an upload when the workspace holds the maximum of uploaded photos', async () => {
    const { db } = createFakeDb({ uploadedCounts: [18, 12] });
    const { bucket, keys } = createFakeBucket();

    await expect(
      addJobPhoto({ db, bucket }, createUploadRequest('before'), 'ws_1', 'job_1'),
    ).rejects.toMatchObject({ code: 'CONFLICT', message: expect.stringContaining('12 uploaded') });
    expect(keys.size).toBe(0);
  });

  it('refuses an upload over the hourly limit of the IP', async () => {
    const { db } = createFakeDb({ rateLimitCount: 31 });
    const { bucket, keys } = createFakeBucket();

    await expect(
      addJobPhoto({ db, bucket }, createUploadRequest('before'), 'ws_1', 'job_1'),
    ).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect(keys.size).toBe(0);
  });

  it('refuses an upload before it reaches R2 when the R2 budget is used up', async () => {
    const { db, updates } = createFakeDb({ isBudgetLeft: false });
    const { bucket, mock } = createFakeBucket();

    await expect(
      addJobPhoto({ db, bucket }, createUploadRequest('before'), 'ws_1', 'job_1'),
    ).rejects.toMatchObject({ code: 'RATE_LIMITED', message: expect.stringContaining('paused') });
    expect(mock.put).not.toHaveBeenCalled();
    expect(updates.filter((params) => params[1] === 'job_1')).toHaveLength(0);
  });

  it('removes the stored files when another request changed the photos first', async () => {
    const { db } = createFakeDb({ updateChanges: 0 });
    const { bucket, keys, mock } = createFakeBucket();

    await expect(
      addJobPhoto({ db, bucket }, createUploadRequest('before'), 'ws_1', 'job_1'),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
    expect(mock.put).toHaveBeenCalledTimes(2);
    expect(keys.size).toBe(0);
  });
});

describe('deleteJobPhoto', () => {
  const upload = {
    id: 'pho_3f9a1c2b7d4e',
    src: '/api/photos/pho_3f9a1c2b7d4e.webp',
    thumb: '/api/photos/pho_3f9a1c2b7d4e-thumb.webp',
  };
  const demo = {
    id: 'lawn-care-before',
    src: '/images/jobs/lawn-care-before.webp',
    thumb: '/images/jobs/thumbs/lawn-care-before.webp',
  };
  const photos = { before: [demo], after: [upload] };

  it('removes an upload from the job and its files from R2', async () => {
    const { db, updates } = createFakeDb({ photos });
    const { bucket, keys } = createFakeBucket([
      'ws/ws_1/pho_3f9a1c2b7d4e.webp',
      'ws/ws_1/pho_3f9a1c2b7d4e-thumb.webp',
      'ws/ws_1/pho_other.webp',
    ]);

    await deleteJobPhoto({ db, bucket }, 'ws_1', 'job_1', upload.id);

    expect(savedPhotos(updates)).toEqual({ before: [demo], after: [] });
    expect([...keys]).toEqual(['ws/ws_1/pho_other.webp']);
  });

  it('removes a demo photo from the job without touching R2', async () => {
    const { db, updates } = createFakeDb({ photos });
    const { bucket, mock } = createFakeBucket();

    await deleteJobPhoto({ db, bucket }, 'ws_1', 'job_1', demo.id);

    expect(savedPhotos(updates)).toEqual({ before: [], after: [upload] });
    expect(mock.delete).not.toHaveBeenCalled();
  });

  it('keeps the files when the guarded update lost a race', async () => {
    const { db } = createFakeDb({ photos, updateChanges: 0 });
    const { bucket, mock } = createFakeBucket();

    await expect(deleteJobPhoto({ db, bucket }, 'ws_1', 'job_1', upload.id)).rejects.toMatchObject({
      code: 'CONFLICT',
    });
    expect(mock.delete).not.toHaveBeenCalled();
  });

  it('answers 404 for a photo the job does not have', async () => {
    const { db } = createFakeDb({ photos });
    const { bucket } = createFakeBucket();

    await expect(
      deleteJobPhoto({ db, bucket }, 'ws_1', 'job_1', 'pho_missing'),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('getPhotoResponse', () => {
  const { bucket } = createFakeBucket(['ws/ws_1/pho_3f9a1c2b7d4e-thumb.webp']);

  it('serves an upload of the workspace with private immutable caching', async () => {
    const response = await getPhotoResponse(bucket, 'ws_1', 'pho_3f9a1c2b7d4e-thumb.webp');

    expect(response.headers.get('Content-Type')).toBe('image/webp');
    expect(response.headers.get('Cache-Control')).toBe('private, max-age=31536000, immutable');
  });

  it('answers 404 without a workspace, for another workspace and for odd file names', async () => {
    for (const [workspaceId, fileName] of [
      [null, 'pho_3f9a1c2b7d4e-thumb.webp'],
      ['ws_2', 'pho_3f9a1c2b7d4e-thumb.webp'],
      ['ws_1', '../ws_2/pho_3f9a1c2b7d4e.webp'],
    ] as const) {
      await expect(getPhotoResponse(bucket, workspaceId, fileName)).rejects.toMatchObject({
        code: 'NOT_FOUND',
      });
    }
  });
});
