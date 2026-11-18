import type { ServiceCategoryType, ServiceInterface } from '@shared/types';

export interface ServiceFormModalPropsInterface {
  /** `null` adds a new service. */
  service: ServiceInterface | null;
  onClose: () => void;
}

/** The price is typed in dollars; the API takes cents. */
export interface ServiceFormValuesInterface {
  name: string;
  category: ServiceCategoryType | undefined;
  description: string;
  unit: string;
  unitPrice: string;
  durationMinutes: number;
  isActive: boolean;
}
