import type { ServiceInterface } from '@shared/types';

import type { ServiceRowInterface } from './types';

export const toService = (row: ServiceRowInterface): ServiceInterface => ({
  id: row.id,
  name: row.name,
  category: row.category,
  description: row.description,
  unit: row.unit,
  unitPriceCents: row.unit_price_cents,
  durationMinutes: row.duration_minutes,
  image: row.image,
  isActive: row.is_active === 1,
});
