import type { TeamInterface } from '@shared/types';

export interface JobsBulkBarPropsInterface {
  selectedIds: string[];
  team: TeamInterface | undefined;
  onClear: () => void;
}
