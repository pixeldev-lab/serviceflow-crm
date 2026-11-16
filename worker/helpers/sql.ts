/** Escapes LIKE wildcards; use with `ESCAPE '\'`. */
export const toLikePattern = (value: string): string =>
  `%${value.replace(/[\\%_]/g, (character) => `\\${character}`)}%`;

/** Invoice status with the derived `overdue` (sent and past due, UTC date). */
export const invoiceStatusSql = (alias: string): string =>
  `CASE WHEN ${alias}.status = 'sent' AND ${alias}.due_date < date('now') THEN 'overdue' ELSE ${alias}.status END`;

export const parseJsonArray = <ItemType>(value: string): ItemType[] => {
  const parsed: unknown = JSON.parse(value);

  return Array.isArray(parsed) ? (parsed as ItemType[]) : [];
};
