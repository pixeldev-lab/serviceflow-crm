import type { ServiceInterface } from '@shared/types';

import { SERVICE_CATEGORY_LABELS } from '@/constants';

/** Catalog grouped by category for the service select; inactive services stay hidden. */
export const toServiceOptions = (services: ServiceInterface[], keepIds: string[]) => {
  const visible = services.filter((service) => service.isActive || keepIds.includes(service.id));
  const categories = [...new Set(visible.map((service) => service.category))];

  return categories.map((category) => ({
    label: SERVICE_CATEGORY_LABELS[category],
    options: visible
      .filter((service) => service.category === category)
      .map((service) => ({ value: service.id, label: service.name })),
  }));
};
