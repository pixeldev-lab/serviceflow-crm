export type ErrorToneType = 'error' | 'warning' | 'info';

export interface ErrorContentInterface {
  title: string;
  description: string;
  /**
   * Warning for expected, temporary conditions (capacity, rate limits, offline); info when nothing
   * went wrong.
   */
  tone: ErrorToneType;
}
