/**
 * Condition: any of the expressions contains the text, upper and lower case alike (ASCII letters).
 * Not LIKE, because D1 refuses LIKE patterns over 50 bytes.
 */
export const containsSql = (expressions: readonly string[], placeholder: string): string =>
  `(${expressions
    .map((expression) => `instr(lower(${expression}), lower(${placeholder})) > 0`)
    .join(' OR ')})`;

/** Invoice status with the derived `overdue` (sent and past due, UTC date). */
export const invoiceStatusSql = (alias: string): string =>
  `CASE WHEN ${alias}.status = 'sent' AND ${alias}.due_date < date('now') THEN 'overdue' ELSE ${alias}.status END`;

export const parseJsonArray = <ItemType>(value: string): ItemType[] => {
  const parsed: unknown = JSON.parse(value);

  return Array.isArray(parsed) ? (parsed as ItemType[]) : [];
};
