import { z } from 'zod';

import { searchSchema } from './common.ts';

/** `GET /api/search?search=` — the same text the lists' search takes. */
export const searchQuerySchema = z.object({
  search: searchSchema,
});

export type SearchQueryType = z.infer<typeof searchQuerySchema>;
