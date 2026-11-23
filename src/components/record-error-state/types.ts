import type { ReactNode } from 'react';

export interface RecordErrorStatePropsInterface {
  /** What the page shows, capitalised: "Job", "Client", "Invoice". */
  recordName: string;
  error: unknown;
  onRetry: () => void;
  isRetrying?: boolean;
  /** Action next to retry, e.g. a link back to the list. */
  action?: ReactNode;
}
