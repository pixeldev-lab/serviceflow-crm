import type { RouteType } from '../router';
import { HEALTH_ROUTES } from './health';
import { WORKSPACE_ROUTES } from './workspace';

export const ROUTES: RouteType[] = [...HEALTH_ROUTES, ...WORKSPACE_ROUTES];
