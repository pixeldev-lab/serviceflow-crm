import type { ClientListItemInterface } from '@shared/types';
import { Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Link } from 'react-router';

import { ClientAvatar, ClientTypeTag } from '@/components';
import { formatDate, formatMoney } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';

/** Fixed columns take 730px; the client column gets the rest (at least ~190px). */
export const TABLE_MIN_WIDTH = 920;

/** Column keys that map to API sort fields. */
export const SORTABLE_COLUMNS = {
  name: 'name',
  lifetimeValue: 'lifetimeValue',
  createdAt: 'createdAt',
} as const;

export const CLIENT_COLUMNS: ColumnsType<ClientListItemInterface> = [
  {
    key: SORTABLE_COLUMNS.name,
    title: 'Client',
    sorter: true,
    className: styles.clientCell,
    render: (_, client) => (
      <div className={styles.client}>
        <ClientAvatar name={client.name} type={client.type} />
        <div className={styles.clientText}>
          <Link
            to={buildPath.clientDetails(client.id)}
            className={styles.clientName}
            title={client.name}
            onClick={(event) => event.stopPropagation()}
          >
            {client.name}
          </Link>
          <Typography.Text type="secondary" ellipsis>
            {client.type === 'commercial' ? client.contactName : client.email}
          </Typography.Text>
        </div>
      </div>
    ),
  },
  {
    key: 'type',
    title: 'Type',
    width: 120,
    render: (_, client) => <ClientTypeTag type={client.type} />,
  },
  {
    key: 'location',
    title: 'Location',
    width: 140,
    ellipsis: true,
    render: (_, client) =>
      client.primaryCity ? (
        <span>
          {client.primaryCity}
          {client.propertiesCount > 1 && (
            <Typography.Text type="secondary"> +{client.propertiesCount - 1}</Typography.Text>
          )}
        </span>
      ) : (
        <Typography.Text type="secondary">—</Typography.Text>
      ),
  },
  {
    key: 'jobs',
    title: 'Jobs',
    align: 'right',
    width: 70,
    render: (_, client) => client.jobsCount,
  },
  {
    key: 'lastJob',
    title: 'Last job',
    width: 130,
    render: (_, client) =>
      client.lastJobDate ? (
        formatDate(client.lastJobDate)
      ) : (
        <Typography.Text type="secondary">—</Typography.Text>
      ),
  },
  {
    key: SORTABLE_COLUMNS.lifetimeValue,
    title: 'Lifetime value',
    align: 'right',
    sorter: true,
    width: 140,
    render: (_, client) => <strong>{formatMoney(client.lifetimeValueCents)}</strong>,
  },
  {
    key: SORTABLE_COLUMNS.createdAt,
    title: 'Client since',
    sorter: true,
    width: 130,
    render: (_, client) => formatDate(client.createdAt),
  },
];
