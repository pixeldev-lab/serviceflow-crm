import { taxRatePercentTextSchema } from '@shared/schemas';
import type { CompanyProfileInterface } from '@shared/types';

import type { CompanyFormValuesInterface } from './types';

/** 825 → "8.25", 800 → "8". */
const toPercentText = (bps: number): string => String(bps / 100);

export const toFormValues = (company: CompanyProfileInterface): CompanyFormValuesInterface => ({
  name: company.name,
  email: company.email,
  phone: company.phone,
  website: company.website,
  address: company.address,
  taxRate: toPercentText(company.taxRateBps),
  paymentTermsDays: company.paymentTermsDays,
});

/** Form values → API input; a tax rate that is not a number stays text so the schema reports it. */
export const toCompanyInput = (values: CompanyFormValuesInterface): Record<string, unknown> => {
  const { taxRate, ...rest } = values;
  const parsedRate = taxRatePercentTextSchema.safeParse(taxRate);

  return { ...rest, taxRateBps: parsedRate.success ? parsedRate.data : taxRate };
};

/** Whether the form differs from the saved profile; typing a value back counts as unchanged. */
export const hasChanges = (
  values: CompanyFormValuesInterface,
  saved: CompanyFormValuesInterface,
): boolean =>
  (Object.keys(saved) as (keyof CompanyFormValuesInterface)[]).some(
    (field) => values[field] !== saved[field],
  );
