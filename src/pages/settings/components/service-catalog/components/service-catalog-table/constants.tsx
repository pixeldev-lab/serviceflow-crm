import type { ServiceInterface } from '@shared/types';
import { Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';

import { SERVICE_CATEGORY_LABELS } from '@/constants';
import { formatDuration, formatMoney } from '@/helpers';

import styles from './styles.module.css';

/** Below this width the table scrolls horizontally inside its card. */
export const TABLE_MIN_WIDTH = 760;

export const SERVICE_COLUMNS: ColumnsType<ServiceInterface> = [
  {
    title: 'Service',
    dataIndex: 'name',
    width: 330,
    render: (_, service) => (
      <div>
        <Typography.Text strong>{service.name}</Typography.Text>
        <Typography.Paragraph type="secondary" ellipsis className={styles.description}>
          {service.description}
        </Typography.Paragraph>
      </div>
    ),
  },
  {
    title: 'Category',
    dataIndex: 'category',
    width: 140,
    render: (_, service) => <Tag>{SERVICE_CATEGORY_LABELS[service.category]}</Tag>,
  },
  {
    title: 'Price',
    dataIndex: 'unitPriceCents',
    align: 'right',
    width: 170,
    render: (_, service) => (
      <span>
        {formatMoney(service.unitPriceCents)}
        <Typography.Text type="secondary"> / {service.unit}</Typography.Text>
      </span>
    ),
  },
  {
    title: 'Duration',
    dataIndex: 'durationMinutes',
    align: 'right',
    width: 120,
    render: (_, service) => formatDuration(service.durationMinutes),
  },
];
