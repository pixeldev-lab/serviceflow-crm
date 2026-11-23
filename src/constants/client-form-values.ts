import type { ClientFormValuesInterface, PropertyFormValuesInterface } from '@/types';

export const EMPTY_PROPERTY: PropertyFormValuesInterface = {
  label: '',
  street: '',
  city: '',
  state: 'TX',
  zip: '',
  areaSqft: '',
};

export const NEW_CLIENT_VALUES: ClientFormValuesInterface = {
  type: 'residential',
  name: '',
  contactName: '',
  email: '',
  phone: '',
  tags: [],
  notes: '',
  properties: [{ ...EMPTY_PROPERTY, label: 'Home' }],
};
