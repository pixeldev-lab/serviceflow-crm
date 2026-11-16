import type { SearchParamsRecordType, SearchParamValueType } from '@shared/helpers';

export const isSameValue = (first: SearchParamValueType, second: SearchParamValueType) =>
  Array.isArray(first) && Array.isArray(second)
    ? first.length === second.length && first.every((item, index) => item === second[index])
    : first === second;

/** Drops values equal to defaults so URLs stay short and readable. */
export const omitDefaults = (
  params: SearchParamsRecordType,
  defaults: SearchParamsRecordType,
): SearchParamsRecordType =>
  Object.fromEntries(
    Object.entries(params).filter(([key, value]) => !isSameValue(value, defaults[key])),
  );
