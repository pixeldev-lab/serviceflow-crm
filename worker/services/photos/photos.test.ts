import type { JobPhotoInterface } from '@shared/types';
import { beforeEach, describe, expect, it } from 'vitest';

import dropUploadsMigration from '../../migrations/0006_drop_uploaded_photos.sql?raw';
import { createSqliteD1 } from '../../testing';

import { JOB_PHOTOS_SQL } from './constants';
import { deleteJobPhoto } from './photos';

const toPhoto = (id: string): JobPhotoInterface => ({
  id,
  src: `/images/jobs/${id}.webp`,
  thumb: `/images/jobs/thumbs/${id}.webp`,
});

const PHOTOS = JSON.stringify({ before: [toPhoto('b1'), toPhoto('b2')], after: [toPhoto('a1')] });

let d1 = createSqliteD1();

const addJob = (workspaceId: string, photos: string) => {
  d1.sqlite
    .prepare(
      "INSERT INTO workspaces (id, created_at, last_seen_at) VALUES (?1, '2026-11-24', '2026-11-24')",
    )
    .run(workspaceId);
  d1.sqlite
    .prepare(
      `INSERT INTO clients (workspace_id, id, name, type, contact_name, email, phone, tags, notes, created_at)
       VALUES (?1, 'cli', 'Ann', 'residential', 'Ann', 'a@example.com', '1', '[]', '', '2026-11-01')`,
    )
    .run(workspaceId);
  d1.sqlite
    .prepare(
      `INSERT INTO properties (workspace_id, id, client_id, label, street, city, state, zip, area_sqft, photo)
       VALUES (?1, 'prp', 'cli', 'Home', 'Oak St', 'Austin', 'TX', '1', 100, NULL)`,
    )
    .run(workspaceId);
  d1.sqlite
    .prepare(
      `INSERT INTO jobs (workspace_id, id, number, client_id, property_id, crew_id, title,
         scheduled_date, start_time, duration_minutes, status, priority, line_items, total_cents,
         notes, photos, status_history, created_at, updated_at)
       VALUES (?1, 'job', 1, 'cli', 'prp', NULL, 'Mowing', '2026-11-24', '08:00', 60, 'new',
         'medium', '[]', 0, '', ?2, '[]', '2026-11-01', '2026-11-01')`,
    )
    .run(workspaceId, photos);
};

const getPhotos = (workspaceId: string) =>
  JSON.parse(
    (
      d1.sqlite.prepare('SELECT photos FROM jobs WHERE workspace_id = ?').get(workspaceId) as {
        photos: string;
      }
    ).photos,
  ) as unknown;

beforeEach(() => {
  d1 = createSqliteD1();
});

describe('deleteJobPhoto', () => {
  beforeEach(() => {
    addJob('ws_1', PHOTOS);
    addJob('ws_2', PHOTOS);
  });

  it("removes a demo photo from the workspace's own job", async () => {
    const { job } = await deleteJobPhoto(d1.db, 'ws_1', 'job', 'b1');

    expect(job.photos).toEqual({ before: [toPhoto('b2')], after: [toPhoto('a1')] });
    expect(getPhotos('ws_2')).toEqual(JSON.parse(PHOTOS));
  });

  it('answers 404 for a photo or a job that is not there', async () => {
    await expect(deleteJobPhoto(d1.db, 'ws_1', 'job', 'b9')).rejects.toMatchObject({
      code: 'NOT_FOUND',
      message: 'Photo not found.',
    });
    await expect(deleteJobPhoto(d1.db, 'ws_3', 'job', 'b1')).rejects.toMatchObject({
      code: 'NOT_FOUND',
      message: 'Job not found.',
    });
  });

  it('refuses when another request changed the photos first', async () => {
    const racingDb = {
      ...d1.db,
      prepare: (sql: string) => {
        const statement = d1.db.prepare(sql);

        if (sql !== JOB_PHOTOS_SQL) {
          return statement;
        }

        return {
          bind: (...values: unknown[]) => ({
            first: async () => {
              const row = await statement.bind(...values).first();

              d1.sqlite.exec(`UPDATE jobs SET photos = '{"before":[],"after":[]}'`);

              return row;
            },
          }),
        };
      },
    } as unknown as D1Database;

    await expect(deleteJobPhoto(racingDb, 'ws_1', 'job', 'b1')).rejects.toMatchObject({
      code: 'CONFLICT',
    });
    expect(getPhotos('ws_1')).toEqual({ before: [], after: [] });
  });
});

describe('migration 0006', () => {
  it('drops references to uploads and keeps demo photos in order', () => {
    addJob(
      'ws_1',
      JSON.stringify({
        before: [toPhoto('b1'), toPhoto('pho_3f9a1c2b7d4e'), toPhoto('b2')],
        after: [toPhoto('pho_4f9a1c2b7d4e')],
      }),
    );
    addJob('ws_2', PHOTOS);

    d1.sqlite.exec(dropUploadsMigration);

    expect(getPhotos('ws_1')).toEqual({ before: [toPhoto('b1'), toPhoto('b2')], after: [] });
    expect(getPhotos('ws_2')).toEqual(JSON.parse(PHOTOS));
  });
});
