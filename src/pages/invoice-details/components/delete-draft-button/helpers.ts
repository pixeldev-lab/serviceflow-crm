import type { BackLinkInterface } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import type { JobRedirectInterface } from './types';

/**
 * Opened from its job → back to that job with the job's own origin. Otherwise the job opens
 * with the invoice's origin, so its back link leads where the invoice was opened from.
 */
export const getJobRedirect = (
  jobId: string,
  backLink: BackLinkInterface,
): JobRedirectInterface => {
  const jobPath = buildPath.jobDetails(jobId);

  if (backLink.path === jobPath) {
    return { path: jobPath, state: backLink.state };
  }

  return { path: jobPath, state: backLink.routeState };
};
