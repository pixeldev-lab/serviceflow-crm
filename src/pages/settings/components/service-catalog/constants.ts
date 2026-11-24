import { SERVICE_CATEGORIES } from '@shared/constants';
import { paginationQuerySchema, searchSchema } from '@shared/schemas';
import { z } from 'zod';

import { SERVICE_CATEGORY_LABELS } from '@/constants';

/** Catalog view state in the URL; the catalog is small, so filtering happens on the client. */
export const SERVICE_CATALOG_PARAMS_SCHEMA = paginationQuerySchema.extend({
  search: searchSchema,
  category: z.enum(SERVICE_CATEGORIES).optional().catch(undefined),
});

export const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((category) => ({
  value: category,
  label: SERVICE_CATEGORY_LABELS[category],
}));

/** Cards added per scroll on mobile. */
export const MOBILE_BATCH_SIZE = 8;

/** Takes the focus back when the dialog of a new service closes. */
export const ADD_SERVICE_BUTTON_ID = 'add-service';
