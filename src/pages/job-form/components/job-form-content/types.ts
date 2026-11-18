import type { JobDetailsInterface } from '@shared/types';

import type { BackLinkInterface } from '@/hooks';

import type { JobFormPrefillInterface } from '../../types';

export interface JobFormContentPropsInterface {
  /** Present when editing an existing job. */
  details?: JobDetailsInterface;
  prefill: JobFormPrefillInterface;
  /** Where Cancel returns; after a save the job details keep the same origin. */
  backLink: BackLinkInterface;
}
