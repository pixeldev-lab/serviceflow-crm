import { API_ROUTES } from '@shared/constants';

import { ApiError, jsonResponse } from '../../helpers';
import type { RouteType } from '../../router';
import { deleteJobPhoto } from '../../services';

const getParam = (params: Record<string, string | undefined>, name: string, message: string) => {
  const value = params[name];

  if (!value) {
    throw new ApiError('NOT_FOUND', message);
  }

  return value;
};

export const PHOTOS_ROUTES: RouteType[] = [
  {
    method: 'DELETE',
    path: API_ROUTES.jobPhoto,
    scope: 'workspace',
    handler: async ({ env, params, workspace }) =>
      jsonResponse(
        await deleteJobPhoto(
          env.DB,
          workspace.id,
          getParam(params, 'id', 'Job not found.'),
          getParam(params, 'photoId', 'Photo not found.'),
        ),
      ),
  },
];
