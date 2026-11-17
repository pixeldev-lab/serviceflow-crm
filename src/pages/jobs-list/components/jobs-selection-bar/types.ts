import type { TeamInterface } from '@shared/types';

export interface JobsSelectionBarPropsInterface {
  selectedIds: string[];
  team: TeamInterface | undefined;
  onDone: () => void;
}
