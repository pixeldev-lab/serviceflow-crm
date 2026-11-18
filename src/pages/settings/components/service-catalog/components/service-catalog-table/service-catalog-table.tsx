import { PAGE_SIZE_OPTIONS } from '@shared/constants';
import type { ServiceInterface } from '@shared/types';
import { useMemo } from 'react';

import { DataTable } from '@/components';
import { pluralize } from '@/helpers';

import { TABLE_MIN_WIDTH } from './constants';
import { getServiceColumns } from './helpers';
import styles from './styles.module.css';
import type { ServiceCatalogTablePropsInterface } from './types';

export const ServiceCatalogTable = (props: ServiceCatalogTablePropsInterface) => {
  const { services, total, page, pageSize, onPageChange, onEdit } = props;
  const columns = useMemo(() => getServiceColumns(onEdit), [onEdit]);

  const getRowProps = (service: ServiceInterface) => ({
    className: styles.row,
    onClick: () => {
      onEdit(service);
    },
  });

  return (
    <DataTable<ServiceInterface>
      rowKey="id"
      columns={columns}
      dataSource={services}
      minWidth={TABLE_MIN_WIDTH}
      onRow={getRowProps}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: PAGE_SIZE_OPTIONS.map(String),
        showTotal: (count) => pluralize(count, 'service'),
        onChange: onPageChange,
      }}
    />
  );
};
