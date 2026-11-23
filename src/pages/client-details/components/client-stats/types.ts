import type { ClientStatsInterface } from '@shared/types';

export interface ClientStatsPropsInterface {
  stats: ClientStatsInterface;
}

export interface VisitStatInterface {
  label: string;
  value: string;
  hint: string;
}
