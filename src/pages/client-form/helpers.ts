import type { ClientDetailsInterface } from '@shared/types';

import type { ClientFormValuesInterface } from '@/types';

export const toFormValues = (details: ClientDetailsInterface): ClientFormValuesInterface => ({
  type: details.client.type,
  name: details.client.name,
  // Residential clients store their own name as the contact; the form hides that field.
  contactName: details.client.type === 'commercial' ? details.client.contactName : '',
  email: details.client.email,
  phone: details.client.phone,
  tags: details.client.tags,
  notes: details.client.notes,
  properties: details.properties.map((property) => ({
    id: property.id,
    label: property.label,
    street: property.street,
    city: property.city,
    state: property.state,
    zip: property.zip,
    areaSqft: property.areaSqft,
  })),
});

/** Only for comparing: the hidden contact person of a residential client is not saved. */
export const toClientInput = (values: ClientFormValuesInterface): ClientFormValuesInterface => ({
  ...values,
  contactName: values.type === 'commercial' ? values.contactName : '',
});
