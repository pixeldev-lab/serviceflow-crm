import type { JobStatusType } from '@shared/types';
import type { ReactNode } from 'react';

export interface BoardDropAreaPropsInterface {
  status: JobStatusType;
  headingId: string;
  isBusy: boolean;
  children: ReactNode;
}
