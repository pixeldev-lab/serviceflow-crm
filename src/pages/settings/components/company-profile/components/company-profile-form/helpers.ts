import { taxRatePercentTextSchema } from '@shared/schemas';
import type { CompanyProfileInterface } from '@shared/types';

import type { FormFieldErrorsType } from '@/helpers';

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

/** Errors of the API field `taxRateBps` belong to the form field `taxRate`. */
export const toFormErrorFields = (
  fields: FormFieldErrorsType<CompanyFormValuesInterface>,
): FormFieldErrorsType<CompanyFormValuesInterface> =>
  fields.map((field) =>
    // Names come from API and zod paths, so they are compared as plain strings.
    String([field.name].flat()[0]) === 'taxRateBps' ? { ...field, name: ['taxRate'] } : field,
  );
