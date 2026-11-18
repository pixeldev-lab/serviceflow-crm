import type { CrewWorkloadInterface } from '@shared/types';

export interface CrewWorkloadPropsInterface {
  workload: CrewWorkloadInterface;
  today: string;
  completedSince: string;
}
