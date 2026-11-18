import type { ClientsListQueryType } from '@shared/schemas';
import type { ClientListItemInterface } from '@shared/types';
import type { TableColumnsType } from 'antd';
import { Typography } from 'antd';
import type { ColumnsType, SorterResult } from 'antd/es/table/interface';
import { Link } from 'react-router';

import { ClientAvatar, ClientTypeTag } from '@/components';
import { formatDate, formatMoney } from '@/helpers';
import type { BackLinkStateInterface } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { SORTABLE_COLUMNS } from './constants';
import styles from './styles.module.css';

type SortFieldType = ClientsListQueryType['sortBy'];

const isSortField = (key: unknown): key is SortFieldType =>
  Object.values<unknown>(SORTABLE_COLUMNS).includes(key);

/** Marks the column that matches the URL sort, so the header shows the arrow. */
export const withSortOrder = (
  columns: TableColumnsType<ClientListItemInterface>,
  params: ClientsListQueryType,
): TableColumnsType<ClientListItemInterface> =>
  columns.map((column) =>
    column.sorter
      ? {
          ...column,
          sortOrder:
            column.key === params.sortBy
              ? params.sortOrder === 'asc'
                ? 'ascend'
                : 'descend'
              : null,
        }
      : column,
  );

/** Table sorter → URL sort; clearing the sort returns to the default (name A–Z). */
export const toSortParams = (
  sorter: SorterResult<ClientListItemInterface> | SorterResult<ClientListItemInterface>[],
): Pick<ClientsListQueryType, 'sortBy' | 'sortOrder'> => {
  const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter;

  if (!activeSorter?.order || !isSortField(activeSorter.columnKey)) {
    return { sortBy: 'name', sortOrder: 'asc' };
  }

  return {
    sortBy: activeSorter.columnKey,
    sortOrder: activeSorter.order === 'ascend' ? 'asc' : 'desc',
  };
};

/** Table columns; links carry `linkState`, so the opened page returns to this list. */
export const getClientColumns = (
  linkState: BackLinkStateInterface,
): ColumnsType<ClientListItemInterface> => [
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
            state={linkState}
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
