import { CLIENT_TYPES } from '@shared/constants';
import { clientInputBaseSchema, commercialContactNameSchema } from '@shared/schemas';

import { CLIENT_TYPE_LABELS } from '@/constants';
import { createZodRule } from '@/helpers';

const clientFields = clientInputBaseSchema.shape;

export const CONTACT_RULES = {
  name: [createZodRule(clientFields.name)],
  contactName: [createZodRule(commercialContactNameSchema)],
  email: [createZodRule(clientFields.email)],
  phone: [createZodRule(clientFields.phone)],
};

export const CLIENT_TYPE_SEGMENTS = CLIENT_TYPES.map((type) => ({
  value: type,
  label: CLIENT_TYPE_LABELS[type],
}));
