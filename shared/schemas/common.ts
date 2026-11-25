import { z } from 'zod';

import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
  SEARCH_MAX_LENGTH,
  SORT_ORDERS,
} from '../constants/index.ts';
import { isValidDate } from '../helpers/index.ts';

/**
 * List query schemas parse URL search params (strings). Invalid values fall back to defaults
 * instead of failing, so a hand-edited or outdated shared link still opens.
 */

/** A longer text (an old link) is cut: an ignored one would show every row. */
export const searchSchema = z
  .string()
  .trim()
  .transform((text) => text.slice(0, SEARCH_MAX_LENGTH).trimEnd())
  .catch('');

export const dateSchema = z.string().refine(isValidDate).optional().catch(undefined);

export const sortOrderSchema = (defaultOrder: (typeof SORT_ORDERS)[number]) =>
  z.enum(SORT_ORDERS).catch(defaultOrder);

/** Comma-separated list of allowed values, e.g. `status=new,scheduled`. Unknown values are dropped. */
export const csvListSchema = <ValueType extends string>(values: readonly ValueType[]) =>
  z
    .string()
    .optional()
    .catch(undefined)
    .transform((value) =>
      (value ? value.split(',') : []).filter((item): item is ValueType =>
        (values as readonly string[]).includes(item),
      ),
    );

/** Comma-separated list of ids. */
export const csvIdsSchema = z
  .string()
  .optional()
  .catch(undefined)
  .transform((value) =>
    (value ? value.split(',') : [])
      .map((item) => item.trim())
      .filter((item) => /^[\w-]{1,64}$/.test(item))
      .slice(0, 20),
  );

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  pageSize: z.coerce
    .number()
    .refine((value) => (PAGE_SIZE_OPTIONS as readonly number[]).includes(value))
    .catch(DEFAULT_PAGE_SIZE),
});
