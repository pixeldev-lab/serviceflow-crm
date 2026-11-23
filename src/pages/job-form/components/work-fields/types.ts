import type { LineItemInterface } from '@shared/types';

export interface WorkFieldsPropsInterface {
  /** Services of the saved job; absent for a new one. */
  savedItems?: LineItemInterface[];
}
