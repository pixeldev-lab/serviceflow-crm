export type SearchParamValueType = string | number | boolean | null | undefined | readonly string[];

export type SearchParamsRecordType = Record<string, SearchParamValueType>;

/**
 * Serializes list params the way list query schemas parse them:
 * arrays become comma-separated values, empty values are skipped.
 */
export const toSearchParams = (params: SearchParamsRecordType): URLSearchParams => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    if (Array.isArray(value)) {
      if (value.length > 0) {
        searchParams.set(key, value.join(','));
      }

      return;
    }

    searchParams.set(key, String(value));
  });

  return searchParams;
};
