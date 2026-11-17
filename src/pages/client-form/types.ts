import type { ClientTypeType } from '@shared/types';

export interface PropertyFormValuesInterface {
  /** Present for saved properties. */
  id?: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  areaSqft: number | null;
}

export interface ClientFormValuesInterface {
  type: ClientTypeType;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  tags: string[];
  notes: string;
  properties: PropertyFormValuesInterface[];
}
