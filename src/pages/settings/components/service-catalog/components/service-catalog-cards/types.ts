import type { ServiceInterface } from '@shared/types';

export interface ServiceCatalogCardsPropsInterface {
  /** All services matching the filters; cards are revealed in batches while scrolling. */
  services: ServiceInterface[];
  onEdit: (service: ServiceInterface) => void;
}
