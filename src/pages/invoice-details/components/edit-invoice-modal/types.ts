import type { InvoiceDetailsInterface } from '@shared/types';
import type { Dayjs } from 'dayjs';

export interface EditInvoiceModalPropsInterface {
  details: InvoiceDetailsInterface;
  onClose: () => void;
}

export interface EditInvoiceFormValuesInterface {
  issueDate: Dayjs | null;
  paymentTermsDays: number;
  note: string;
}

export type IsDateDisabledType = (date: Dayjs) => boolean;

export interface PaymentTermsOptionInterface {
  value: number;
  label: string;
}
