import type { API_ERROR_CODES } from '../constants/index.ts';

export type ApiErrorCodeType = (typeof API_ERROR_CODES)[number];

export interface ApiErrorFieldInterface {
  path: string;
  message: string;
}

export interface ApiErrorBodyInterface {
  code: ApiErrorCodeType;
  message: string;
  fields?: ApiErrorFieldInterface[];
}

export interface ApiErrorResponseInterface {
  error: ApiErrorBodyInterface;
}
