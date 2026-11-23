import type { JobListItemInterface } from '@shared/types';
import type { ReactNode } from 'react';

export interface BoardCardContentPropsInterface {
  job: JobListItemInterface;
  /** The link to the job; plain text in the copy that follows the pointer. */
  title: ReactNode;
  status: ReactNode;
}
