import type { FormRule } from 'antd';
import { invoiceUpdateInputBaseSchema } from '@shared/schemas';

import { createZodRule } from '@/helpers';

export const DATE_FORMAT = 'YYYY-MM-DD';

const invoiceFields = invoiceUpdateInputBaseSchema.shape;

/** The picker holds a Dayjs value; the shared schema checks the formatted date on submit. */
export const EDIT_INVOICE_RULES: Record<'issueDate' | 'paymentTermsDays' | 'note', FormRule[]> = {
  issueDate: [{ required: true, message: 'Choose an issue date' }],
  paymentTermsDays: [createZodRule(invoiceFields.paymentTermsDays)],
  note: [createZodRule(invoiceFields.note)],
};
