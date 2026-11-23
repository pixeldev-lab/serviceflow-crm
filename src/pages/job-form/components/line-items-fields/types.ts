import type { LineItemInterface } from '@shared/types';
import type { FormListFieldData, FormListOperation } from 'antd';
import type { Ref } from 'react';

export interface LineItemsFieldsHandleInterface {
  /** Adds an empty row. */
  add: () => void;
}

export interface LineItemsFieldsPropsInterface {
  ref: Ref<LineItemsFieldsHandleInterface>;
  fields: FormListFieldData[];
  operations: FormListOperation;
  /** Line items saved on the job; their prices are kept on save. */
  savedItems: LineItemInterface[];
}
