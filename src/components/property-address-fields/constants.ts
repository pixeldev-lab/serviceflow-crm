import { propertyInputSchema } from '@shared/schemas';

import { createZodRule } from '@/helpers';

const propertyFields = propertyInputSchema.shape;

export const PROPERTY_RULES = {
  label: [createZodRule(propertyFields.label)],
  street: [createZodRule(propertyFields.street)],
  city: [createZodRule(propertyFields.city)],
  state: [createZodRule(propertyFields.state)],
  zip: [createZodRule(propertyFields.zip)],
  areaSqft: [createZodRule(propertyFields.areaSqft)],
};
