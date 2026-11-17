/** `?3, ?4, ?5` placeholders for an IN list starting at the given parameter index. */
export const toPlaceholders = (count: number, startIndex: number): string =>
  Array.from({ length: count }, (_, index) => `?${startIndex + index}`).join(', ');
