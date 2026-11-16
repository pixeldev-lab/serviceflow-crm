import type { RouteType } from '../router';
import { CLIENTS_ROUTES } from './clients';
import { HEALTH_ROUTES } from './health';
import { SERVICES_ROUTES } from './services';
import { WORKSPACE_ROUTES } from './workspace';

export const ROUTES: RouteType[] = [
  ...HEALTH_ROUTES,
  ...WORKSPACE_ROUTES,
  ...SERVICES_ROUTES,
  ...CLIENTS_ROUTES,
];
