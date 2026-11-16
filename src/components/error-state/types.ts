export interface ErrorStatePropsInterface {
  error: unknown;
  onRetry?: () => void;
  isRetrying?: boolean;
  /** Smaller layout for cards and widgets. */
  isCompact?: boolean;
}
