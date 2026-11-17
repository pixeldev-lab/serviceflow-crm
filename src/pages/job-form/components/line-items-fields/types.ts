import type { LineItemInterface } from '@shared/types';

export interface LineItemsFieldsPropsInterface {
  /** Line items saved on the job; their prices are kept on save. */
  savedItems: LineItemInterface[];
}
