import { API_ROUTES, JOB_PHOTO_UPLOAD_FIELDS } from '@shared/constants';
import type {
  JobInputType,
  JobScheduleInputType,
  JobsBulkInputType,
  JobsListQueryType,
} from '@shared/schemas';
import type {
  BulkJobsResultInterface,
  JobDetailsInterface,
  JobListItemInterface,
  JobStatusType,
  PaginatedResponseInterface,
} from '@shared/types';

import { apiRequest } from '../client';
import type { JobPhotoUploadInterface } from './types';

export const fetchJobs = (params: JobsListQueryType, signal?: AbortSignal) =>
  apiRequest<PaginatedResponseInterface<JobListItemInterface>>(API_ROUTES.jobs, {
    query: params,
    signal,
  });

export const fetchJob = (jobId: string, signal?: AbortSignal) =>
  apiRequest<JobDetailsInterface>(API_ROUTES.job, { pathParams: { id: jobId }, signal });

export const createJob = (input: JobInputType) =>
  apiRequest<JobDetailsInterface>(API_ROUTES.jobs, { method: 'POST', body: input });

export const updateJob = (jobId: string, input: JobInputType) =>
  apiRequest<JobDetailsInterface>(API_ROUTES.job, {
    method: 'PUT',
    pathParams: { id: jobId },
    body: input,
  });

export const changeJobStatus = (jobId: string, status: JobStatusType) =>
  apiRequest<JobDetailsInterface>(API_ROUTES.jobStatus, {
    method: 'PATCH',
    pathParams: { id: jobId },
    body: { status },
  });

export const moveJob = (jobId: string, input: JobScheduleInputType) =>
  apiRequest<JobDetailsInterface>(API_ROUTES.jobSchedule, {
    method: 'PATCH',
    pathParams: { id: jobId },
    body: input,
  });

export const bulkUpdateJobs = (input: JobsBulkInputType) =>
  apiRequest<BulkJobsResultInterface>(API_ROUTES.jobsBulk, { method: 'POST', body: input });

export const addJobPhoto = (jobId: string, upload: JobPhotoUploadInterface) => {
  const form = new FormData();
  form.set(JOB_PHOTO_UPLOAD_FIELDS.group, upload.group);
  form.set(JOB_PHOTO_UPLOAD_FIELDS.photo, upload.photo, 'photo');
  form.set(JOB_PHOTO_UPLOAD_FIELDS.thumb, upload.thumb, 'thumb');

  return apiRequest<JobDetailsInterface>(API_ROUTES.jobPhotos, {
    method: 'POST',
    pathParams: { id: jobId },
    body: form,
  });
};

export const deleteJobPhoto = (jobId: string, photoId: string) =>
  apiRequest<JobDetailsInterface>(API_ROUTES.jobPhoto, {
    method: 'DELETE',
    pathParams: { id: jobId, photoId },
  });
