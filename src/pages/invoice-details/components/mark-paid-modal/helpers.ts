import { getTodayUtc } from '@shared/helpers';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

import { DATE_FORMAT } from './constants';
import type { MarkPaidFormValuesInterface } from './types';

export const getInitialValues = (): MarkPaidFormValuesInterface => ({
  paidDate: dayjs(getTodayUtc()),
});

/** The payment date can be from the issue date up to today (UTC). */
export const isPaymentDateDisabled = (issueDate: string) => (date: Dayjs) => {
  const value = date.format(DATE_FORMAT);

  return value < issueDate || value > getTodayUtc();
};

export const toPaymentInput = (values: MarkPaidFormValuesInterface) => ({
  paidDate: values.paidDate?.format(DATE_FORMAT) ?? '',
});
