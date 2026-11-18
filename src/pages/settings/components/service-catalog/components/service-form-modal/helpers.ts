import { priceTextSchema } from '@shared/schemas';
import type { ServiceInterface } from '@shared/types';

import { DEFAULT_DURATION_MINUTES } from './constants';
import type { ServiceFormValuesInterface } from './types';

/** 6550 → "65.50" (no thousands separators, so it can be edited as typed). */
const toPriceText = (cents: number): string => (cents / 100).toFixed(2);

export const toFormValues = (service: ServiceInterface | null): ServiceFormValuesInterface =>
  service
    ? {
        name: service.name,
        category: service.category,
        description: service.description,
        unit: service.unit,
        unitPrice: toPriceText(service.unitPriceCents),
        durationMinutes: service.durationMinutes,
        isActive: service.isActive,
      }
    : {
        name: '',
        category: undefined,
        description: '',
        unit: '',
        unitPrice: '',
        durationMinutes: DEFAULT_DURATION_MINUTES,
        isActive: true,
      };

/** Form values → API input; a price that is not an amount stays text so the schema reports it. */
export const toServiceInput = (values: ServiceFormValuesInterface): Record<string, unknown> => {
  const { unitPrice, ...rest } = values;
  const parsedPrice = priceTextSchema.safeParse(unitPrice);

  return { ...rest, unitPriceCents: parsedPrice.success ? parsedPrice.data : unitPrice };
};
