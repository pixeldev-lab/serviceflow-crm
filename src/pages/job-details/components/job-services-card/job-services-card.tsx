import { Card, Typography } from 'antd';

import { formatMoney } from '@/helpers';

import styles from './styles.module.css';
import type { JobServicesCardPropsInterface } from './types';

const QUANTITY_FORMAT = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export const JobServicesCard = (props: JobServicesCardPropsInterface) => {
  const { job } = props;

  return (
    <Card title="Services">
      <ul className={styles.list}>
        {job.lineItems.map((item) => (
          <li key={item.serviceId} className={styles.item}>
            <div className={styles.name}>
              <Typography.Text strong>{item.name}</Typography.Text>
              <Typography.Text type="secondary" className={styles.meta}>
                {QUANTITY_FORMAT.format(item.quantity)} × {formatMoney(item.unitPriceCents)} /{' '}
                {item.unit}
              </Typography.Text>
            </div>
            <span className={styles.amount}>
              {formatMoney(Math.round(item.quantity * item.unitPriceCents))}
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.total}>
        <Typography.Text type="secondary">Job total (before tax)</Typography.Text>
        <strong>{formatMoney(job.totalCents)}</strong>
      </div>
    </Card>
  );
};
