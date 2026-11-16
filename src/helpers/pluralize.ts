/** pluralize(1, 'client') → "1 client", pluralize(3, 'property', 'properties') → "3 properties". */
export const pluralize = (count: number, singular: string, plural = `${singular}s`): string =>
  `${count} ${count === 1 ? singular : plural}`;
