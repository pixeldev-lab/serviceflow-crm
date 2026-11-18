import type { DashboardInterface } from '@shared/types';

export interface KpiCardsPropsInterface {
  dashboard: DashboardInterface;
}

export type KpiToneType = 'default' | 'danger';

export interface KpiChangeInterface {
  /** Rounded percent; positive is growth. */
  percent: number;
  /** What it is compared with: "vs last month". */
  label: string;
  /** Full wording for the tooltip. */
  description: string;
}

export interface KpiCardInterface {
  key: string;
  label: string;
  value: string;
  /** The list that explains the number. */
  path: string;
  note: string;
  tone: KpiToneType;
  change: KpiChangeInterface | null;
}
