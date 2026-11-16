import { z } from 'zod';

import { CLIENT_TYPES } from '../constants/index.ts';
import { paginationQuerySchema, searchSchema, sortOrderSchema } from './common.ts';

export const CLIENTS_SORT_FIELDS = ['name', 'createdAt', 'lifetimeValue'] as const;

export const clientsListQuerySchema = paginationQuerySchema.extend({
  search: searchSchema,
  type: z.enum(CLIENT_TYPES).optional().catch(undefined),
  tag: z.string().trim().max(50).optional().catch(undefined),
  sortBy: z.enum(CLIENTS_SORT_FIELDS).catch('name'),
  sortOrder: sortOrderSchema('asc'),
});

export type ClientsListQueryType = z.infer<typeof clientsListQuerySchema>;
