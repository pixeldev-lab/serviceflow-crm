import type { ServiceCategoryType } from './enums.ts';

export interface ServiceInterface {
  id: string;
  name: string;
  category: ServiceCategoryType;
  description: string;
  unit: string;
  unitPriceCents: number;
  durationMinutes: number;
  image: string | null;
  isActive: boolean;
}
