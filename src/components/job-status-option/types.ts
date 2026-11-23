import type { JobStatusType } from '@shared/types';

export interface JobStatusOptionPropsInterface {
  status: JobStatusType;
  /** What choosing the option asks for first, e.g. "choose a crew". */
  hint?: string;
}
