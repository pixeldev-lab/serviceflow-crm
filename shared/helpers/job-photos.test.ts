import { describe, expect, it } from 'vitest';

import type { JobPhotoInterface, JobPhotosInterface } from '../types/index.ts';
import { getJobPhotoAddError, isUploadedPhoto } from './job-photos.ts';

const toPhoto = (id: string): JobPhotoInterface => ({
  id,
  src: `/${id}.webp`,
  thumb: `/${id}-t.webp`,
});

const toPhotos = (before: number, after: number): JobPhotosInterface => ({
  before: Array.from({ length: before }, (_, index) => toPhoto(`b${index}`)),
  after: Array.from({ length: after }, (_, index) => toPhoto(`a${index}`)),
});

describe('getJobPhotoAddError', () => {
  it('allows before photos on any job that is not cancelled', () => {
    expect(getJobPhotoAddError('new', 'before', toPhotos(0, 0))).toBeNull();
    expect(getJobPhotoAddError('completed', 'before', toPhotos(1, 1))).toBeNull();
    expect(getJobPhotoAddError('cancelled', 'before', toPhotos(0, 0))).toBe('cancelled');
  });

  it('allows after photos only once the job is in progress', () => {
    expect(getJobPhotoAddError('scheduled', 'after', toPhotos(0, 0))).toBe('not_started');
    expect(getJobPhotoAddError('in_progress', 'after', toPhotos(0, 0))).toBeNull();
    expect(getJobPhotoAddError('completed', 'after', toPhotos(0, 0))).toBeNull();
  });

  it('counts before and after photos together against the job limit', () => {
    expect(getJobPhotoAddError('completed', 'after', toPhotos(3, 2))).toBeNull();
    expect(getJobPhotoAddError('completed', 'before', toPhotos(3, 3))).toBe('job_full');
  });
});

describe('isUploadedPhoto', () => {
  it('tells uploads from demo photos by the id prefix', () => {
    expect(isUploadedPhoto(toPhoto('pho_3f9a1c2b7d4e'))).toBe(true);
    expect(isUploadedPhoto(toPhoto('lawn-care-before'))).toBe(false);
  });
});
