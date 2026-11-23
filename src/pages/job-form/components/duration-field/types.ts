import type { LineItemInterface } from '@shared/types';

export interface DurationFieldPropsInterface {
  /** Services of the saved job; absent for a new one. */
  savedItems?: LineItemInterface[];
}
