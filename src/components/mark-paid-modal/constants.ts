import type { FormRule } from 'antd';

export const DATE_FORMAT = 'YYYY-MM-DD';

/** The picker holds a Dayjs value; the shared schema checks the formatted date on submit. */
export const PAID_DATE_RULE: FormRule = { required: true, message: 'Choose a payment date' };
