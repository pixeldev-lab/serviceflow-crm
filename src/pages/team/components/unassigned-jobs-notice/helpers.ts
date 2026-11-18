import { UNASSIGNED_CREW_ID } from '@shared/schemas';

import { buildListPath } from '@/helpers';
import { ROUTE_PATHS } from '@/navigation/route-paths';

/** Jobs list with new jobs that have no crew (scheduled and in-progress jobs always have one). */
export const buildUnassignedJobsPath = (): string =>
  buildListPath(ROUTE_PATHS.jobs, { crewId: [UNASSIGNED_CREW_ID], status: ['new'] });
