import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

const DATE_FORMAT = 'YYYY-MM-DD';

/** A `YYYY-MM-DD` URL value → the value of a date picker. */
export const toDateValue = (value: string | undefined): Dayjs | null =>
  value ? dayjs(value) : null;

/** The value of a date picker → `YYYY-MM-DD`. */
export const fromDateValue = (value: Dayjs | null | undefined): string | undefined =>
  value ? value.format(DATE_FORMAT) : undefined;
