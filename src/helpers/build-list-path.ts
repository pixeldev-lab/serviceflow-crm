import { type SearchParamsRecordType, toSearchParams } from '@shared/helpers';

/** A list page with filters in the URL, as the list query schemas parse them. */
export const buildListPath = (path: string, params: SearchParamsRecordType): string =>
  `${path}?${toSearchParams(params).toString()}`;
