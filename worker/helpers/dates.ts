/** Today's date in UTC (YYYY-MM-DD); the demo works in UTC dates. */
export const getTodayUtc = (): string => new Date().toISOString().slice(0, 10);
