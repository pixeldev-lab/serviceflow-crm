import { companyInputBaseSchema, taxRatePercentTextSchema } from '@shared/schemas';

import { createZodRule } from '@/helpers';

const companyFields = companyInputBaseSchema.shape;

/** One rule per field from the shared schema, so the form and the API agree. */
export const COMPANY_RULES = {
  name: [createZodRule(companyFields.name)],
  email: [createZodRule(companyFields.email)],
  phone: [createZodRule(companyFields.phone)],
  website: [createZodRule(companyFields.website)],
  address: [createZodRule(companyFields.address)],
  taxRate: [createZodRule(taxRatePercentTextSchema)],
  paymentTermsDays: [createZodRule(companyFields.paymentTermsDays)],
};

export const PAYMENT_TERMS_OPTIONS = [
  { value: 0, label: 'Due on receipt' },
  ...[7, 14, 15, 30, 45, 60, 90].map((days) => ({ value: days, label: `Net ${days} days` })),
];

/** The API field `taxRateBps` is typed as `taxRate` (percent) in the form. */
export const COMPANY_FIELD_PATHS = { taxRateBps: 'taxRate' };
