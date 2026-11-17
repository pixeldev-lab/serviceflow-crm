import type { ReactNode } from 'react';

export interface ErrorStatePropsInterface {
  error: unknown;
  onRetry?: () => void;
  isRetrying?: boolean;
  /** Smaller layout for cards and widgets. */
  isCompact?: boolean;
  /** Extra action next to retry, e.g. a link back to the list. */
  action?: ReactNode;
}
