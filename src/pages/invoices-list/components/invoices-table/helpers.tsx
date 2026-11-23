import type { InvoicesListQueryType } from '@shared/schemas';
import type { InvoiceListItemInterface } from '@shared/types';
import type { TableColumnsType } from 'antd';
import { Typography } from 'antd';
import type { ColumnsType, SorterResult } from 'antd/es/table/interface';
import type { MouseEvent } from 'react';
import { Link } from 'react-router';

import { ClientAvatar } from '@/components';
import { formatDate, formatMoney } from '@/helpers';
import type { BackLinkStateInterface } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import type { PayInvoiceHandlerType } from '../../types';
import { InvoiceStatusControl } from '../invoice-status-control';
import { SORTABLE_COLUMNS } from './constants';
import styles from './styles.module.css';

type SortFieldType = InvoicesListQueryType['sortBy'];

const isSortField = (key: unknown): key is SortFieldType =>
  Object.values<unknown>(SORTABLE_COLUMNS).includes(key);

const stopPropagation = (event: MouseEvent) => {
  event.stopPropagation();
};

/** Marks the column that matches the URL sort, so the header shows the arrow. */
export const withSortOrder = (
  columns: TableColumnsType<InvoiceListItemInterface>,
  params: InvoicesListQueryType,
): TableColumnsType<InvoiceListItemInterface> =>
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

/** Table sorter → URL sort; clearing the sort returns to the default (unpaid first). */
export const toSortParams = (
  sorter: SorterResult<InvoiceListItemInterface> | SorterResult<InvoiceListItemInterface>[],
): Pick<InvoicesListQueryType, 'sortBy' | 'sortOrder'> => {
  const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter;

  if (!activeSorter?.order || !isSortField(activeSorter.columnKey)) {
    return { sortBy: 'unpaidFirst', sortOrder: 'desc' };
  }

  return {
    sortBy: activeSorter.columnKey,
    sortOrder: activeSorter.order === 'ascend' ? 'asc' : 'desc',
  };
};

/** Table columns; links carry `linkState`, so the opened page returns to this list. */
export const getInvoiceColumns = (
  linkState: BackLinkStateInterface,
  onPayRequest: PayInvoiceHandlerType,
): ColumnsType<InvoiceListItemInterface> => [
  {
    key: SORTABLE_COLUMNS.number,
    title: 'Invoice',
    sorter: true,
    width: 150,
    render: (_, invoice) => (
      <div className={styles.stack}>
        <Link
          to={buildPath.invoiceDetails(invoice.id)}
          className={styles.number}
          state={linkState}
          onClick={stopPropagation}
        >
          {invoice.number}
        </Link>
        <Typography.Text type="secondary" className={styles.secondary}>
          Job #{invoice.jobNumber}
        </Typography.Text>
      </div>
    ),
  },
  {
    key: 'client',
    title: 'Client',
    className: styles.truncatedCell,
    render: (_, invoice) => (
      <div className={styles.client}>
        <ClientAvatar name={invoice.clientName} type={invoice.clientType} />
        <div className={styles.stack}>
          <Link
            to={buildPath.clientDetails(invoice.clientId)}
            className={styles.clientName}
            title={invoice.clientName}
            state={linkState}
            onClick={stopPropagation}
          >
            {invoice.clientName}
          </Link>
          <Typography.Text type="secondary" className={styles.secondary} ellipsis>
            {invoice.jobTitle}
          </Typography.Text>
        </div>
      </div>
    ),
  },
  {
    key: SORTABLE_COLUMNS.issueDate,
    title: 'Issued',
    sorter: true,
    width: 130,
    render: (_, invoice) => formatDate(invoice.issueDate),
  },
  {
    key: SORTABLE_COLUMNS.dueDate,
    title: 'Due',
    sorter: true,
    width: 150,
    render: (_, invoice) => (
      <div className={styles.stack}>
        {invoice.status === 'overdue' ? (
          <Typography.Text type="danger">{formatDate(invoice.dueDate)}</Typography.Text>
        ) : (
          <span>{formatDate(invoice.dueDate)}</span>
        )}
        {invoice.paidAt && (
          <Typography.Text type="secondary" className={styles.secondary}>
            Paid {formatDate(invoice.paidAt)}
          </Typography.Text>
        )}
      </div>
    ),
  },
  {
    key: 'status',
    title: 'Status',
    width: 110,
    render: (_, invoice) => <InvoiceStatusControl invoice={invoice} onPayRequest={onPayRequest} />,
  },
  {
    key: SORTABLE_COLUMNS.totalCents,
    title: 'Total',
    align: 'right',
    sorter: true,
    width: 120,
    render: (_, invoice) => <strong>{formatMoney(invoice.totalCents)}</strong>,
  },
];
