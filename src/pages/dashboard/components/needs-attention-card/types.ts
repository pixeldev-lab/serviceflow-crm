import type { DashboardAttentionInterface } from '@shared/types';
import type { ReactNode } from 'react';

export interface NeedsAttentionCardPropsInterface {
  attention: DashboardAttentionInterface;
  today: string;
}

export type AttentionToneType = 'error' | 'warning' | 'info' | 'neutral';

export interface AttentionItemInterface {
  key: string;
  label: string;
  /** Second line: an amount, a date or what to do. */
  detail: string;
  count: number;
  path: string;
  icon: ReactNode;
  tone: AttentionToneType;
}
