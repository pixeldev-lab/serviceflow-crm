import type { ReactNode } from 'react';

export interface EmptyStatePropsInterface {
  title: string;
  description?: ReactNode;
  /** Primary action, e.g. "New job" or "Clear filters". */
  action?: ReactNode;
  /** Custom illustration; defaults to the Ant Design simple empty image. */
  illustration?: ReactNode;
  isCompact?: boolean;
}
