import { PAGE_SIZE_OPTIONS } from '@shared/constants';
import type { ClientListItemInterface } from '@shared/types';
import type { TableProps } from 'antd';
import { useNavigate } from 'react-router';

import { DataTable } from '@/components';
import { pluralize } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import { CLIENT_COLUMNS, TABLE_MIN_WIDTH } from './constants';
import { toSortParams, withSortOrder } from './helpers';
import styles from './styles.module.css';
import type { ClientsTablePropsInterface } from './types';

export const ClientsTable = (props: ClientsTablePropsInterface) => {
  const { clients, total, params, setParams, onPageChange, isFetching } = props;
  const navigate = useNavigate();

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
      void navigate(buildPath.clientDetails(client.id));
    },
  });

  return (
    <DataTable<ClientListItemInterface>
      rowKey="id"
      className={styles.table}
      columns={withSortOrder(CLIENT_COLUMNS, params)}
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
