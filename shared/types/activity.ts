import type { ActivityTypeType } from './enums.ts';

export interface ActivityInterface {
  id: string;
  type: ActivityTypeType;
  entityType: 'job' | 'invoice' | 'client';
  entityId: string;
  message: string;
  createdAt: string;
}
