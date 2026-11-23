import { clientInputBaseSchema } from '@shared/schemas';

import { createZodRule } from '@/helpers';

const clientFields = clientInputBaseSchema.shape;

/**
 * Field rules come from the shared schema, so the form and the API agree. Each field has
 * one rule, so an empty field shows one message.
 */
export const CLIENT_RULES = {
  tags: [createZodRule(clientFields.tags)],
  notes: [createZodRule(clientFields.notes)],
};
