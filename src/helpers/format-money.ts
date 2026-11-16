const MONEY_FORMAT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/** Formats cents as dollars: 12345 → "$123.45". */
export const formatMoney = (cents: number): string => MONEY_FORMAT.format(cents / 100);
