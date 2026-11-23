import type { InvoiceInterface } from '@shared/types';
import type { Dayjs } from 'dayjs';

export type MarkPaidInvoiceType = Pick<
  InvoiceInterface,
  'id' | 'number' | 'issueDate' | 'totalCents'
>;

export interface MarkPaidModalPropsInterface {
  invoice: MarkPaidInvoiceType;
  open: boolean;
  onClose: VoidFunction;
  /** The payment is saved; the button that opened the dialog is gone by then. */
  onPaid: VoidFunction;
}

export interface MarkPaidFormValuesInterface {
  paidDate: Dayjs | null;
}
