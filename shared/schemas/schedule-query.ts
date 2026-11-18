import { z } from 'zod';

import { isValidDate } from '../helpers/index.ts';

/**
 * One selected day (`?date=YYYY-MM-DD`): the grid shows its week, the mobile agenda the day.
 * An invalid or missing date falls back to today.
 */
export const scheduleQuerySchema = z.object({
  date: z.string().refine(isValidDate).optional().catch(undefined),
});

export type ScheduleQueryType = z.infer<typeof scheduleQuerySchema>;
