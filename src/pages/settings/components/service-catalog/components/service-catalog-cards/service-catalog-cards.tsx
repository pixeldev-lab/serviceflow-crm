import { Tag, Typography } from 'antd';
import { useState } from 'react';

import { InfiniteScrollFooter } from '@/components';
import { SERVICE_CATEGORY_LABELS } from '@/constants';
import { formatDuration, formatMoney } from '@/helpers';

import { MOBILE_BATCH_SIZE } from '../../constants';
import styles from './styles.module.css';
import type { ServiceCatalogCardsPropsInterface } from './types';

/** Mobile list: no pagination, the next batch appears when the user scrolls to the end. */
export const ServiceCatalogCards = (props: ServiceCatalogCardsPropsInterface) => {
  const { services } = props;
  const [visibleCount, setVisibleCount] = useState(MOBILE_BATCH_SIZE);
  const visibleServices = services.slice(0, visibleCount);
  const countLabel = `${services.length} ${services.length === 1 ? 'service' : 'services'}`;

  const handleLoadMore = () => {
    setVisibleCount((count) => count + MOBILE_BATCH_SIZE);
  };

  return (
    <div className={styles.root}>
      <Typography.Text type="secondary" className={styles.count}>
        {countLabel}
      </Typography.Text>
      <ul className={styles.list}>
        {visibleServices.map((service) => (
          <li key={service.id} className={styles.card}>
            <div className={styles.header}>
              <Typography.Text strong>{service.name}</Typography.Text>
              <Tag className={styles.tag}>{SERVICE_CATEGORY_LABELS[service.category]}</Tag>
            </div>
            <Typography.Paragraph type="secondary" className={styles.description}>
              {service.description}
            </Typography.Paragraph>
            <div className={styles.meta}>
              <span>
                <strong>{formatMoney(service.unitPriceCents)}</strong>
                <Typography.Text type="secondary"> / {service.unit}</Typography.Text>
              </span>
              <Typography.Text type="secondary">
                {formatDuration(service.durationMinutes)}
              </Typography.Text>
            </div>
          </li>
        ))}
      </ul>
      <InfiniteScrollFooter
        loadedCount={visibleServices.length}
        hasMore={visibleCount < services.length}
        isLoading={false}
        onLoadMore={handleLoadMore}
        endLabel={`All ${countLabel} shown`}
      />
    </div>
  );
};
