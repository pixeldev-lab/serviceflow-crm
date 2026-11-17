import type { JobStatusType } from '@shared/types';

import { ALL_STATUSES_KEY } from '../../constants';

/** "All" for no filter, the status for one; several statuses (from a shared link) select none. */
export const getSelectedChip = (statuses: JobStatusType[]): string | null => {
  if (statuses.length === 0) {
    return ALL_STATUSES_KEY;
  }

  return statuses.length === 1 ? (statuses[0] ?? null) : null;
};
