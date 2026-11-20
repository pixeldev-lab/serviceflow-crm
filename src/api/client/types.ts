import type { SearchParamsRecordType } from '@shared/helpers';
import type {
  ApiErrorCodeType,
  ApiErrorFieldInterface,
  ScheduleConflictInterface,
} from '@shared/types';

/** API error codes plus client-side failures that never reach the server. */
export type ApiRequestErrorCodeType = ApiErrorCodeType | 'NETWORK_ERROR';

export type QueryParamsType = SearchParamsRecordType;

export type PathParamsType = Record<string, string>;

export interface ApiRequestErrorOptionsInterface {
  code: ApiRequestErrorCodeType;
  message: string;
  status: number;
  fields?: ApiErrorFieldInterface[];
  conflicts?: ScheduleConflictInterface[];
}

export interface ApiRequestOptionsInterface {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  pathParams?: PathParamsType;
  query?: QueryParamsType;
  body?: unknown;
  signal?: AbortSignal;
}

export interface DownloadedFileInterface {
  blob: Blob;
  fileName: string;
}
