import type { JobStatusType } from '@shared/types';

export interface JobStatusOptionPropsInterface {
  status: JobStatusType;
  /** Why the option is disabled, e.g. "assign a crew first". */
  hint?: string;
}
