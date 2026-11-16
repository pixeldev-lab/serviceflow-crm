import type { z } from 'zod';

/** Parses URL search params with a shared list query schema (schemas fall back to defaults). */
export const parseQueryParams = <Schema extends z.ZodType>(
  url: URL,
  schema: Schema,
): z.infer<Schema> => schema.parse(Object.fromEntries(url.searchParams));
