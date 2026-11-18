import type { ReactNode } from 'react';

import type { BackLinkStateInterface } from '@/hooks';

export interface HistoryRowPropsInterface {
  to: string;
  state: BackLinkStateInterface;
  title: ReactNode;
  secondary: ReactNode;
  status: ReactNode;
  amount: string;
}
