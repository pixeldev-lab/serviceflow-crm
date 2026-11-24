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

/** The API field `taxRateBps` is typed as `taxRate` (percent) in the form. */
export const COMPANY_FIELD_PATHS = { taxRateBps: 'taxRate' };

/** Shown only while the form has changes; the focus leaves with it. */
export const SAVE_BUTTON_ID = 'company-profile-save';
