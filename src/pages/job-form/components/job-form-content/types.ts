import type { JobDetailsInterface } from '@shared/types';

import type { JobFormPrefillInterface } from '../../types';

export interface JobFormContentPropsInterface {
  /** Present when editing an existing job. */
  details?: JobDetailsInterface;
  prefill: JobFormPrefillInterface;
}
