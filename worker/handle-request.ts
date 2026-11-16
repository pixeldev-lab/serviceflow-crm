import { WORKSPACE_COOKIE_MAX_AGE_SECONDS, WORKSPACE_COOKIE_NAME } from './constants';
import { ApiError, errorResponse, isD1CapacityError, readCookie, serializeCookie } from './helpers';
import { createRouter } from './router';
import { ROUTES } from './routes';
import { resolveWorkspace } from './services';

const matchRoute = createRouter(ROUTES);

const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  console.error(error);

  if (error instanceof Error && error.message.includes('no such table')) {
    console.error('Hint: the local database is not set up. Run `npm run db:reset`.');
  }

  if (isD1CapacityError(error)) {
    return new ApiError(
      'CAPACITY_EXCEEDED',
      'The demo is at capacity right now. Please try again later.',
    );
  }

  return new ApiError('INTERNAL_ERROR', 'Something went wrong. Please try again.');
};

export const handleRequest = async (request: Request, env: Env): Promise<Response> => {
  try {
    const url = new URL(request.url);
    const { route, params } = matchRoute(request, url);
    const context = { request, env, params, url };

    if (route.scope === 'public') {
      return await route.handler(context);
    }

    const workspace = await resolveWorkspace(
      env.DB,
      request,
      readCookie(request, WORKSPACE_COOKIE_NAME),
    );
    const response = await route.handler({ ...context, workspace });

    if (workspace.isNew) {
      const headers = new Headers(response.headers);
      headers.append(
        'Set-Cookie',
        serializeCookie(WORKSPACE_COOKIE_NAME, workspace.id, WORKSPACE_COOKIE_MAX_AGE_SECONDS),
      );

      return new Response(response.body, { status: response.status, headers });
    }

    return response;
  } catch (error) {
    return errorResponse(toApiError(error));
  }
};
