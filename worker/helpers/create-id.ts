/** Short random id with a readable prefix, e.g. `cli_3f9a1c2b7d4e`. */
export const createId = (prefix: string): string =>
  `${prefix}_${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}`;
