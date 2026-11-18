import { useState } from 'react';

import { EmptyState } from '@/components';

import { DashboardCard } from '../dashboard-card';
import { ServiceDonut, ServiceLegend } from './components';
import { toServiceSegments } from './helpers';
import styles from './styles.module.css';
import type { ActiveCategoryType, RevenueByServiceCardPropsInterface } from './types';

/** Paid revenue by service category: donut and a legend table that highlight each other. */
export const RevenueByServiceCard = (props: RevenueByServiceCardPropsInterface) => {
  const { categories, periodMonths } = props;
  const [activeCategory, setActiveCategory] = useState<ActiveCategoryType>(null);
  const segments = toServiceSegments(categories);
  const total = segments.reduce((sum, segment) => sum + segment.amountCents, 0);
  const periodLabel = `Last ${periodMonths} months`;

  return (
    <DashboardCard
      id="revenue-by-service"
      title="Revenue by service"
      extra={<span className={styles.period}>{periodLabel}</span>}
    >
      {segments.length === 0 ? (
        <EmptyState
          isCompact
          title="No payments yet"
          description="Revenue by service appears once invoices are paid."
        />
      ) : (
        <div className={styles.container}>
          <div className={styles.body}>
            <ServiceDonut
              segments={segments}
              total={total}
              activeCategory={activeCategory}
              onActiveCategoryChange={setActiveCategory}
            />
            <ServiceLegend
              segments={segments}
              total={total}
              caption={`Paid revenue by service, ${periodLabel.toLowerCase()}`}
              activeCategory={activeCategory}
              onActiveCategoryChange={setActiveCategory}
            />
          </div>
        </div>
      )}
    </DashboardCard>
  );
};
