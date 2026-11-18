import { PAGE_SIZE_OPTIONS } from '@shared/constants';
import type { ClientListItemInterface } from '@shared/types';
import type { TableProps } from 'antd';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';

import { DataTable } from '@/components';
import { pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { TABLE_MIN_WIDTH } from './constants';
import { getClientColumns, toSortParams, withSortOrder } from './helpers';
import styles from './styles.module.css';
import type { ClientsTablePropsInterface } from './types';

export const ClientsTable = (props: ClientsTablePropsInterface) => {
  const { clients, total, params, setParams, onPageChange, isFetching } = props;
  const navigate = useNavigate();
  const linkState = useOriginState('Clients');
  const columns = useMemo(() => getClientColumns(linkState), [linkState]);

  const handleChange: TableProps<ClientListItemInterface>['onChange'] = (
    _pagination,
    _filters,
    sorter,
    extra,
  ) => {
    if (extra.action === 'sort') {
      setParams(toSortParams(sorter));
    }
  };

  const getRowProps = (client: ClientListItemInterface) => ({
    className: styles.row,
    onClick: () => {
      void navigate(buildPath.clientDetails(client.id), { state: linkState });
    },
  });

  return (
    <DataTable<ClientListItemInterface>
      rowKey="id"
      className={styles.table}
      columns={withSortOrder(columns, params)}
      dataSource={clients}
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
        showTotal: (count) => pluralize(count, 'client'),
        onChange: onPageChange,
      }}
    />
  );
};
