import type { ReactNode } from 'react';

export interface DashboardCardPropsInterface {
  /** Unique within the page; labels the section. */
  id: string;
  title: string;
  /** Short line under the title: a period, a total. */
  description?: ReactNode;
  /** Right side of the header: a link or a period label. */
  extra?: ReactNode;
  className?: string;
  children: ReactNode;
}
