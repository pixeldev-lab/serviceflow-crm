import type { CompanyProfileInterface } from '@shared/types';

export interface CompanyProfileFormPropsInterface {
  company: CompanyProfileInterface;
}

/** The tax rate is typed in percent; the API takes basis points. */
export interface CompanyFormValuesInterface {
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  taxRate: string;
  paymentTermsDays: number;
}
