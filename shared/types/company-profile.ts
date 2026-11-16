export interface CompanyProfileInterface {
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  /** Tax rate in basis points: 825 = 8.25%. */
  taxRateBps: number;
  paymentTermsDays: number;
}
