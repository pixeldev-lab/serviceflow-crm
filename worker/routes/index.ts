import type { RouteType } from '../router';
import { CLIENTS_ROUTES } from './clients';
import { COMPANY_ROUTES } from './company';
import { DASHBOARD_ROUTES } from './dashboard';
import { HEALTH_ROUTES } from './health';
import { INVOICES_ROUTES } from './invoices';
import { JOBS_ROUTES } from './jobs';
import { PHOTOS_ROUTES } from './photos';
import { SCHEDULE_ROUTES } from './schedule';
import { SEARCH_ROUTES } from './search';
import { SERVICES_ROUTES } from './services';
import { TEAM_ROUTES } from './team';
import { WORKSPACE_ROUTES } from './workspace';

export const ROUTES: RouteType[] = [
  ...HEALTH_ROUTES,
  ...WORKSPACE_ROUTES,
  ...SERVICES_ROUTES,
  ...CLIENTS_ROUTES,
  ...JOBS_ROUTES,
  ...PHOTOS_ROUTES,
  ...SCHEDULE_ROUTES,
  ...INVOICES_ROUTES,
  ...TEAM_ROUTES,
  ...COMPANY_ROUTES,
  ...DASHBOARD_ROUTES,
  ...SEARCH_ROUTES,
];
