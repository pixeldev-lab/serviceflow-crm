import { Pagination, Tag, Typography } from 'antd';

import { SERVICE_CATEGORY_LABELS } from '@/constants';
import { formatDuration, formatMoney } from '@/helpers';

import styles from './styles.module.css';
import type { ServiceCatalogCardsPropsInterface } from './types';

export const ServiceCatalogCards = (props: ServiceCatalogCardsPropsInterface) => {
  const { services, total, page, pageSize, onPageChange } = props;

  return (
    <div className={styles.root}>
      <ul className={styles.list}>
        {services.map((service) => (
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
      <Pagination
        className={styles.pagination}
        current={page}
        pageSize={pageSize}
        total={total}
        onChange={onPageChange}
        size="small"
        showSizeChanger={false}
      />
    </div>
  );
};
