import type { JobStatusType } from '@shared/types';

export interface JobStatusTagPropsInterface {
  status: JobStatusType;
  /** Shows a caret inside the tag when the tag opens a menu. */
  hasMenu?: boolean;
}
