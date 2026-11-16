import type { ApiErrorCodeType, ApiErrorFieldInterface } from '@shared/types';

/** API error codes plus client-side failures that never reach the server. */
export type ApiRequestErrorCodeType = ApiErrorCodeType | 'NETWORK_ERROR';

export type QueryValueType = string | number | boolean | null | undefined | readonly string[];

export type QueryParamsType = Record<string, QueryValueType>;

export type PathParamsType = Record<string, string>;

export interface ApiRequestErrorOptionsInterface {
  code: ApiRequestErrorCodeType;
  message: string;
  status: number;
  fields?: ApiErrorFieldInterface[];
}

export interface ApiRequestOptionsInterface {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  pathParams?: PathParamsType;
  query?: QueryParamsType;
  body?: unknown;
  signal?: AbortSignal;
}
