import type { InvoiceInterface } from '@shared/types';
import type { Dayjs } from 'dayjs';

export interface MarkPaidModalPropsInterface {
  invoice: InvoiceInterface;
  open: boolean;
  onClose: () => void;
}

export interface MarkPaidFormValuesInterface {
  paidDate: Dayjs | null;
}
