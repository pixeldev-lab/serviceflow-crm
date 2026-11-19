/** Cents of the first dollar amount in a text ("Revenue this month $13,596.22 …" → 1359622). */
export const parseMoney = (text: string | null): number => {
  const match = text?.match(/\$([\d,]+\.\d{2})/);

  if (!match) {
    throw new Error(`No amount in "${text}"`);
  }

  return Math.round(Number(match[1].replace(/,/g, '')) * 100);
};
