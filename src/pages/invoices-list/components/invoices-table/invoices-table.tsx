import { PAGE_SIZE_OPTIONS } from '@shared/constants';
import type { InvoiceListItemInterface } from '@shared/types';
import type { TableProps } from 'antd';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';

import { DataTable } from '@/components';
import { pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { TABLE_MIN_WIDTH } from './constants';
import { getInvoiceColumns, toSortParams, withSortOrder } from './helpers';
import styles from './styles.module.css';
import type { InvoicesTablePropsInterface } from './types';

export const InvoicesTable = (props: InvoicesTablePropsInterface) => {
  const { invoices, total, params, setParams, onPageChange, isFetching, onPayRequest } = props;
  const navigate = useNavigate();
  const linkState = useOriginState('Invoices');
  const columns = useMemo(
    () => getInvoiceColumns(linkState, onPayRequest),
    [linkState, onPayRequest],
  );

  const handleChange: TableProps<InvoiceListItemInterface>['onChange'] = (
    _pagination,
    _filters,
    sorter,
    extra,
  ) => {
    if (extra.action === 'sort') {
      setParams(toSortParams(sorter));
    }
  };

  const getRowProps = (invoice: InvoiceListItemInterface) => ({
    className: styles.row,
    onClick: () => {
      void navigate(buildPath.invoiceDetails(invoice.id), { state: linkState });
    },
  });

  return (
    <DataTable<InvoiceListItemInterface>
      rowKey="id"
      className={styles.table}
      columns={withSortOrder(columns, params)}
      dataSource={invoices}
      minWidth={TABLE_MIN_WIDTH}
      loading={isFetching}
      onChange={handleChange}
      onRow={getRowProps}
      showSorterTooltip={false}
      pagination={{
        current: params.page,
        pageSize: params.pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: PAGE_SIZE_OPTIONS.map(String),
        showTotal: (count) => pluralize(count, 'invoice'),
        onChange: onPageChange,
      }}
    />
  );
};
