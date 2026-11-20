import { API_ROUTES } from '@shared/constants';
import {
  jobInputSchema,
  jobScheduleInputSchema,
  jobsBulkInputSchema,
  jobsListQuerySchema,
  jobStatusInputSchema,
} from '@shared/schemas';

import {
  ApiError,
  buildCsvFileName,
  csvResponse,
  jsonResponse,
  parseJsonBody,
  parseQueryParams,
} from '../../helpers';
import type { RouteType } from '../../router';
import {
  bulkUpdateJobs,
  changeJobStatus,
  createJob,
  exportJobsCsv,
  getJobDetails,
  listJobs,
  moveJob,
  updateJob,
} from '../../services';

const getJobId = (params: Record<string, string | undefined>): string => {
  if (!params.id) {
    throw new ApiError('NOT_FOUND', 'Job not found.');
  }

  return params.id;
};

/** `/api/jobs/bulk` and `/api/jobs/export` are listed before `/api/jobs/:id`, the first match wins. */
export const JOBS_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.jobs,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) =>
      jsonResponse(
        await listJobs(env.DB, workspace.id, parseQueryParams(url, jobsListQuerySchema)),
      ),
  },
  {
    method: 'GET',
    path: API_ROUTES.jobsExport,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) =>
      csvResponse(
        buildCsvFileName('jobs'),
        await exportJobsCsv(env.DB, workspace.id, parseQueryParams(url, jobsListQuerySchema)),
      ),
  },
  {
    method: 'POST',
    path: API_ROUTES.jobs,
    scope: 'workspace',
    handler: async ({ env, request, workspace }) => {
      const input = await parseJsonBody(request, jobInputSchema);

      return jsonResponse(await createJob(env.DB, workspace.id, input), { status: 201 });
    },
  },
  {
    method: 'POST',
    path: API_ROUTES.jobsBulk,
    scope: 'workspace',
    handler: async ({ env, request, workspace }) => {
      const input = await parseJsonBody(request, jobsBulkInputSchema);

      return jsonResponse(await bulkUpdateJobs(env.DB, workspace.id, input));
    },
  },
  {
    method: 'GET',
    path: API_ROUTES.job,
    scope: 'workspace',
    handler: async ({ env, params, workspace }) =>
      jsonResponse(await getJobDetails(env.DB, workspace.id, getJobId(params))),
  },
  {
    method: 'PUT',
    path: API_ROUTES.job,
    scope: 'workspace',
    handler: async ({ env, params, request, workspace }) => {
      const jobId = getJobId(params);
      const input = await parseJsonBody(request, jobInputSchema);

      return jsonResponse(await updateJob(env.DB, workspace.id, jobId, input));
    },
  },
  {
    method: 'PATCH',
    path: API_ROUTES.jobStatus,
    scope: 'workspace',
    handler: async ({ env, params, request, workspace }) => {
      const jobId = getJobId(params);
      const { status } = await parseJsonBody(request, jobStatusInputSchema);

      return jsonResponse(await changeJobStatus(env.DB, workspace.id, jobId, status));
    },
  },
  {
    method: 'PATCH',
    path: API_ROUTES.jobSchedule,
    scope: 'workspace',
    handler: async ({ env, params, request, workspace }) => {
      const jobId = getJobId(params);
      const input = await parseJsonBody(request, jobScheduleInputSchema);

      return jsonResponse(await moveJob(env.DB, workspace.id, jobId, input));
    },
  },
];
