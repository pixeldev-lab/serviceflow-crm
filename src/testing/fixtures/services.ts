import type { ServiceInterface } from '@shared/types';

export const MOWING_SERVICE: ServiceInterface = {
  id: 'svc_mowing',
  name: 'Lawn Mowing',
  category: 'lawn_care',
  description: 'Mow, edge and blow.',
  unit: 'visit',
  unitPriceCents: 6500,
  durationMinutes: 60,
  image: null,
  isActive: true,
};

export const HEDGE_SERVICE: ServiceInterface = {
  id: 'svc_hedge',
  name: 'Hedge Trimming',
  category: 'lawn_care',
  description: 'Shape hedges and shrubs.',
  unit: 'hour',
  unitPriceCents: 4550,
  durationMinutes: 60,
  image: null,
  isActive: true,
};

export const SERVICES = [MOWING_SERVICE, HEDGE_SERVICE];
