/** "+1", "+2", ... for the selected items that do not fit next to the first one. */
export const getOmittedLabel = (omittedValues: unknown[]) => `+${omittedValues.length}`;
