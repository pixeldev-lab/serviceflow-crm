import type { ApiErrorFieldInterface, ClientDetailsInterface } from '@shared/types';
import type { FormInstance } from 'antd';

import type { ClientFormValuesInterface } from './types';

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

/** "properties.0.zip" → ['properties', 0, 'zip']. */
const toFieldName = (path: string): (string | number)[] =>
  path.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part));

type FieldErrorsType = Parameters<FormInstance<ClientFormValuesInterface>['setFields']>[0];

/** Field errors from zod issues or the API, in the shape Form.setFields expects. */
export const toFieldErrors = (errors: ApiErrorFieldInterface[]): FieldErrorsType =>
  errors.map((error) => ({
    // Paths are dynamic strings (zod issues, API errors), so they cannot match the typed paths.
    name: toFieldName(error.path) as FieldErrorsType[number]['name'],
    errors: [error.message],
  }));
