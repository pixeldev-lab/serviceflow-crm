import type { ServiceInterface } from '@shared/types';
import { Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';

import { SERVICE_CATEGORY_LABELS } from '@/constants';
import { formatDuration, formatMoney } from '@/helpers';

import { getServiceButtonId } from '../../helpers';
import { ServiceCover } from '../service-cover';
import styles from './styles.module.css';
import type { EditServiceHandlerType } from './types';

/** Table columns; the service name is a button that opens the edit form (the row click too). */
export const getServiceColumns = (
  onEdit: EditServiceHandlerType,
): ColumnsType<ServiceInterface> => [
  {
    title: 'Service',
    dataIndex: 'name',
    width: 370,
    render: (_, service) => (
      <div className={styles.nameCell}>
        <ServiceCover image={service.image} size="thumbnail" />
        <div className={styles.nameText}>
          <button
            id={getServiceButtonId(service.id)}
            type="button"
            className={styles.nameButton}
            onClick={(event) => {
              event.stopPropagation();
              onEdit(service);
            }}
          >
            {service.name}
          </button>
          <Typography.Paragraph type="secondary" ellipsis className={styles.description}>
            {service.description}
          </Typography.Paragraph>
        </div>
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
    width: 110,
    render: (_, service) => formatDuration(service.durationMinutes),
  },
  {
    title: 'Status',
    dataIndex: 'isActive',
    width: 110,
    render: (_, service) =>
      service.isActive ? <Tag color="success">Active</Tag> : <Tag color="default">Inactive</Tag>,
  },
];
