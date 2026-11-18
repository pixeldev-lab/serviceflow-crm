import type { JobDetailsInterface } from '@shared/types';

import type { BackLinkStateInterface } from '@/hooks';

export interface JobInfoCardPropsInterface {
  details: JobDetailsInterface;
  /** Route state for the client link, so the client page returns to this job. */
  linkState: BackLinkStateInterface;
}
