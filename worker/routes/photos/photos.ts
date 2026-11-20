import { API_ROUTES } from '@shared/constants';

import { WORKSPACE_COOKIE_NAME } from '../../constants';
import { ApiError, jsonResponse, readCookie } from '../../helpers';
import type { RouteType } from '../../router';
import { addJobPhoto, deleteJobPhoto, getPhotoResponse, isWorkspaceId } from '../../services';

const getParam = (params: Record<string, string | undefined>, name: string, message: string) => {
  const value = params[name];

  if (!value) {
    throw new ApiError('NOT_FOUND', message);
  }

  return value;
};

export const PHOTOS_ROUTES: RouteType[] = [
  {
    method: 'POST',
    path: API_ROUTES.jobPhotos,
    scope: 'workspace',
    handler: async ({ env, params, request, workspace }) =>
      jsonResponse(
        await addJobPhoto(
          { db: env.DB, bucket: env.PHOTOS },
          request,
          workspace.id,
          getParam(params, 'id', 'Job not found.'),
        ),
        { status: 201 },
      ),
  },
  {
    method: 'DELETE',
    path: API_ROUTES.jobPhoto,
    scope: 'workspace',
    handler: async ({ env, params, workspace }) =>
      jsonResponse(
        await deleteJobPhoto(
          { db: env.DB, bucket: env.PHOTOS },
          workspace.id,
          getParam(params, 'id', 'Job not found.'),
          getParam(params, 'photoId', 'Photo not found.'),
        ),
      ),
  },
  {
    // Public: an image request without a cookie must not create a workspace. The cookie's
    // workspace id is the R2 prefix, so a visitor reads only their own uploads.
    method: 'GET',
    path: API_ROUTES.photo,
    scope: 'public',
    handler: async ({ env, params, request }) => {
      const cookie = readCookie(request, WORKSPACE_COOKIE_NAME);

      return getPhotoResponse(
        env.PHOTOS,
        cookie && isWorkspaceId(cookie) ? cookie : null,
        getParam(params, 'file', 'Photo not found.'),
      );
    },
  },
];
