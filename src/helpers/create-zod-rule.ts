import type { FormRule } from 'antd';
import type { z } from 'zod';

/**
 * Ant Design Form rule from a field of a shared zod schema, so the form shows
 * the same messages as the API.
 */
export const createZodRule = (schema: z.ZodType): FormRule => ({
  validator: async (_, value: unknown) => {
    const result = schema.safeParse(value);

    if (!result.success) {
      throw new Error(result.error.issues[0]?.message ?? 'Invalid value');
    }
  },
});
