import { ApiError, errorResponse, isD1CapacityError } from './helpers';
import { createRouter } from './router';
import { ROUTES } from './routes';
import { requireWorkspace } from './services';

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

    const workspace = await requireWorkspace(env.DB, request);

    return await route.handler({ ...context, workspace });
  } catch (error) {
    return errorResponse(toApiError(error));
  }
};
