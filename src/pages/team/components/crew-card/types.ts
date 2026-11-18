import type { CrewInterface, CrewMemberInterface, CrewWorkloadInterface } from '@shared/types';

export interface CrewCardPropsInterface {
  crew: CrewInterface;
  /** Already sorted: the lead first. */
  members: CrewMemberInterface[];
  /** Missing only if the crew was added after the workload loaded. */
  workload: CrewWorkloadInterface | undefined;
  today: string;
  completedSince: string;
}
