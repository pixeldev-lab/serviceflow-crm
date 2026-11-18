import type { ServiceInterface } from '@shared/types';
import type { z } from 'zod';

import type { SetListParamsType } from '@/hooks';

import type { SERVICE_CATALOG_PARAMS_SCHEMA } from './constants';

export type ServiceCatalogParamsType = z.infer<typeof SERVICE_CATALOG_PARAMS_SCHEMA>;

export interface ServiceCatalogListPropsInterface {
  services: ServiceInterface[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number, pageSize: number) => void;
}

export interface ServiceCatalogFiltersPropsInterface {
  params: ServiceCatalogParamsType;
  setParams: SetListParamsType<ServiceCatalogParamsType>;
}

/** `null` = closed; `{ service: null }` = adding a new service. */
export type ServiceEditorStateType = { service: ServiceInterface | null } | null;
