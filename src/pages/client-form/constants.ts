import { CLIENT_TYPES } from '@shared/constants';
import {
  clientInputBaseSchema,
  commercialContactNameSchema,
  propertyInputSchema,
} from '@shared/schemas';

import { CLIENT_TYPE_LABELS } from '@/constants';
import { createZodRule } from '@/helpers';

import type { ClientFormValuesInterface, PropertyFormValuesInterface } from './types';

const clientFields = clientInputBaseSchema.shape;
const propertyFields = propertyInputSchema.shape;

/**
 * Field rules come from the shared schema, so the form and the API agree. Each field has
 * one rule, so an empty field shows one message.
 */
export const CLIENT_RULES = {
  name: [createZodRule(clientFields.name)],
  contactName: [createZodRule(commercialContactNameSchema)],
  email: [createZodRule(clientFields.email)],
  phone: [createZodRule(clientFields.phone)],
  tags: [createZodRule(clientFields.tags)],
  notes: [createZodRule(clientFields.notes)],
};

export const PROPERTY_RULES = {
  label: [createZodRule(propertyFields.label)],
  street: [createZodRule(propertyFields.street)],
  city: [createZodRule(propertyFields.city)],
  state: [createZodRule(propertyFields.state)],
  zip: [createZodRule(propertyFields.zip)],
  areaSqft: [createZodRule(propertyFields.areaSqft)],
};

export const CLIENT_TYPE_SEGMENTS = CLIENT_TYPES.map((type) => ({
  value: type,
  label: CLIENT_TYPE_LABELS[type],
}));

export const EMPTY_PROPERTY: PropertyFormValuesInterface = {
  label: '',
  street: '',
  city: '',
  state: 'TX',
  zip: '',
  areaSqft: null,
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
