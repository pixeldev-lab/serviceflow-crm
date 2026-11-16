import { ApiError } from '../helpers';
import type { CompiledRouteInterface, RouteMatchInterface, RouteType } from './types';

/** Minimal router on top of URLPattern; enough for a small REST API. */
export const createRouter = (routes: RouteType[]) => {
  const compiledRoutes: CompiledRouteInterface[] = routes.map((route) => ({
    route,
    pattern: new URLPattern({ pathname: route.path }),
  }));

  return (request: Request, url: URL): RouteMatchInterface => {
    let isPathKnown = false;

    for (const { route, pattern } of compiledRoutes) {
      const match = pattern.exec({ pathname: url.pathname });

      if (!match) {
        continue;
      }

      isPathKnown = true;

      if (route.method === request.method) {
        return { route, params: match.pathname.groups };
      }
    }

    if (isPathKnown) {
      throw new ApiError('METHOD_NOT_ALLOWED', 'Method not allowed.');
    }

    throw new ApiError('NOT_FOUND', 'Not found.');
  };
};
