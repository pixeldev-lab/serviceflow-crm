import type { ServiceInterface } from '@shared/types';

import type { ServiceCatalogParamsType } from './types';

export const filterServices = (
  services: ServiceInterface[],
  params: ServiceCatalogParamsType,
): ServiceInterface[] => {
  const search = params.search.toLowerCase();

  return services.filter(
    (service) =>
      (!params.category || service.category === params.category) &&
      (!search ||
        service.name.toLowerCase().includes(search) ||
        service.description.toLowerCase().includes(search)),
  );
};

export const getPageItems = <ItemType>(
  items: ItemType[],
  page: number,
  pageSize: number,
): ItemType[] => items.slice((page - 1) * pageSize, page * pageSize);
