import { SERVICE_CATEGORIES } from '@shared/constants';
import { priceTextSchema, serviceInputBaseSchema } from '@shared/schemas';

import { SERVICE_CATEGORY_LABELS } from '@/constants';
import { createZodRule } from '@/helpers';

const serviceFields = serviceInputBaseSchema.shape;

/** One rule per field from the shared schema, so the form and the API agree. */
export const SERVICE_RULES = {
  name: [createZodRule(serviceFields.name)],
  category: [createZodRule(serviceFields.category)],
  unitPrice: [createZodRule(priceTextSchema)],
  unit: [createZodRule(serviceFields.unit)],
  durationMinutes: [createZodRule(serviceFields.durationMinutes)],
  description: [createZodRule(serviceFields.description)],
};

/** The API field `unitPriceCents` is typed as `unitPrice` (dollars) in the form. */
export const SERVICE_FIELD_PATHS = { unitPriceCents: 'unitPrice' };

export const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((category) => ({
  value: category,
  label: SERVICE_CATEGORY_LABELS[category],
}));

export const DEFAULT_DURATION_MINUTES = 60;
