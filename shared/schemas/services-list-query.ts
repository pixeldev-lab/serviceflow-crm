import { z } from 'zod';

export const servicesListQuerySchema = z.object({
  includeInactive: z
    .enum(['true', 'false'])
    .optional()
    .catch(undefined)
    .transform((value) => value === 'true'),
});

export type ServicesListQueryType = z.infer<typeof servicesListQuerySchema>;
