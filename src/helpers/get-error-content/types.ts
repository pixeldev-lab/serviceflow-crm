export type ErrorToneType = 'error' | 'warning';

export interface ErrorContentInterface {
  title: string;
  description: string;
  /** Warning for expected, temporary conditions (capacity, rate limits, offline). */
  tone: ErrorToneType;
}
