import type { ActivityInterface } from '@shared/types';

export type ActivityInputType = Pick<
  ActivityInterface,
  'type' | 'entityType' | 'entityId' | 'message'
>;
