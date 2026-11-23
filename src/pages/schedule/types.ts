import type { JobListItemInterface } from '@shared/types';

import type { MoveJobVariablesInterface } from '@/api';

export interface NewJobPathOptionsInterface {
  date: string;
  crewId?: string | null;
  time?: string;
}

export type JobHandlerType = (job: JobListItemInterface) => void;

export type MoveJobHandlerType = (variables: MoveJobVariablesInterface) => void;
