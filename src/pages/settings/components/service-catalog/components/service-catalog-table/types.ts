import type { ServiceInterface } from '@shared/types';

import type { ServiceCatalogListPropsInterface } from '../../types';

export type EditServiceHandlerType = (service: ServiceInterface) => void;

export interface ServiceCatalogTablePropsInterface extends ServiceCatalogListPropsInterface {
  onEdit: EditServiceHandlerType;
}
