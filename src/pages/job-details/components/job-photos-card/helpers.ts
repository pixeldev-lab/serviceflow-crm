/** "Before photo", or "Before photo 2 of 3" when the group has several. */
export const getPhotoAlt = (label: string, index: number, count: number) =>
  count > 1 ? `${label} photo ${index + 1} of ${count}` : `${label} photo`;
