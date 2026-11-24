import { Tag, Typography } from 'antd';
import { useState } from 'react';

import { InfiniteScrollFooter } from '@/components';
import { SERVICE_CATEGORY_LABELS } from '@/constants';
import { formatDuration, formatMoney, pluralize } from '@/helpers';

import { MOBILE_BATCH_SIZE } from '../../constants';
import { getServiceButtonId } from '../../helpers';
import { ServiceCover } from '../service-cover';
import styles from './styles.module.css';
import type { ServiceCatalogCardsPropsInterface } from './types';

/**
 * Mobile list: no pagination, the next batch appears when the user scrolls to the end.
 * The name is a button stretched over the card, so a tap anywhere opens the edit form.
 */
export const ServiceCatalogCards = (props: ServiceCatalogCardsPropsInterface) => {
  const { services, onEdit } = props;
  const [visibleCount, setVisibleCount] = useState(MOBILE_BATCH_SIZE);
  const visibleServices = services.slice(0, visibleCount);
  const countLabel = pluralize(services.length, 'service');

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
              <ServiceCover image={service.image} size="thumbnail" />
              <button
                id={getServiceButtonId(service.id)}
                type="button"
                className={styles.nameButton}
                onClick={() => {
                  onEdit(service);
                }}
              >
                {service.name}
              </button>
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
              <span className={styles.metaEnd}>
                <Typography.Text type="secondary">
                  {formatDuration(service.durationMinutes)}
                </Typography.Text>
                {!service.isActive && (
                  <Tag color="default" className={styles.tag}>
                    Inactive
                  </Tag>
                )}
              </span>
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
