import type { ReactNode } from 'react';

export interface HistoryRowPropsInterface {
  to: string;
  title: ReactNode;
  secondary: ReactNode;
  status: ReactNode;
  amount: string;
}
