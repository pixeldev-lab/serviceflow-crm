import type { ServiceCategoryType } from '@shared/types';

export interface ServiceRowInterface {
  id: string;
  name: string;
  category: ServiceCategoryType;
  description: string;
  unit: string;
  unit_price_cents: number;
  duration_minutes: number;
  image: string | null;
  is_active: number;
}
