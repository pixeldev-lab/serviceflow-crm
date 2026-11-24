import { addDays, getTodayUtc } from '@shared/helpers';
import type { InvoiceInterface } from '@shared/types';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

import { PAYMENT_TERMS_OPTIONS } from '@/constants';

import { DATE_FORMAT } from './constants';
import type {
  EditInvoiceFormValuesInterface,
  IsDateDisabledType,
  PaymentTermsOptionInterface,
} from './types';

const DAY_MS = 86_400_000;

/** Days from the issue date to the due date (both `YYYY-MM-DD`, UTC). */
export const getPaymentTermsDays = (issueDate: string, dueDate: string): number =>
  Math.round((Date.parse(dueDate) - Date.parse(issueDate)) / DAY_MS);

/** The standard terms, plus the draft's own terms when they are not one of them. */
export const getPaymentTermsOptions = (days: number): PaymentTermsOptionInterface[] =>
  PAYMENT_TERMS_OPTIONS.some((option) => option.value === days)
    ? PAYMENT_TERMS_OPTIONS
    : [...PAYMENT_TERMS_OPTIONS, { value: days, label: `Net ${days} days` }].sort(
        (first, second) => first.value - second.value,
      );

export const toFormValues = (invoice: InvoiceInterface): EditInvoiceFormValuesInterface => ({
  issueDate: dayjs(invoice.issueDate),
  paymentTermsDays: getPaymentTermsDays(invoice.issueDate, invoice.dueDate),
  note: invoice.note,
});

/** The issue date can be from the job date up to today (UTC). */
export const isIssueDateDisabled =
  (jobDate: string): IsDateDisabledType =>
  (date) => {
    const value = date.format(DATE_FORMAT);

    return value < jobDate || value > getTodayUtc();
  };

export const keepAllowedDate =
  (isDisabled: IsDateDisabledType) =>
  (date: Dayjs | null, previous: Dayjs | null): Dayjs | null =>
    date && isDisabled(date) ? previous : date;

/** `null` while the issue date is empty. */
export const getDueDate = (issueDate: Dayjs | null | undefined, paymentTermsDays: number) =>
  issueDate ? addDays(issueDate.format(DATE_FORMAT), paymentTermsDays) : null;

export const toUpdateInput = (values: EditInvoiceFormValuesInterface) => ({
  issueDate: values.issueDate?.format(DATE_FORMAT) ?? '',
  paymentTermsDays: values.paymentTermsDays,
  note: values.note,
});
