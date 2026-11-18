import type { CompanyProfileInterface } from '@shared/types';

import type { CompanyRowInterface } from './types';

export const toCompanyProfile = (row: CompanyRowInterface): CompanyProfileInterface => ({
  name: row.name,
  email: row.email,
  phone: row.phone,
  website: row.website,
  address: row.address,
  taxRateBps: row.tax_rate_bps,
  paymentTermsDays: row.payment_terms_days,
});
