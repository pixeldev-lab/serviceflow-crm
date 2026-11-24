import type { z } from 'zod';

/** What a save would send, as text; values the schema refuses are compared as they are. */
export const toComparableInput = (schema: z.ZodType, input: unknown): string => {
  const parsed = schema.safeParse(input);

  return JSON.stringify(parsed.success ? parsed.data : input);
};
