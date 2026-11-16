import { PAGE_SIZE_OPTIONS } from '@shared/constants';
import type { ServiceInterface } from '@shared/types';

import { DataTable } from '@/components';

import { SERVICE_COLUMNS, TABLE_MIN_WIDTH } from './constants';
import type { ServiceCatalogTablePropsInterface } from './types';

export const ServiceCatalogTable = (props: ServiceCatalogTablePropsInterface) => {
  const { services, total, page, pageSize, onPageChange } = props;

  return (
    <DataTable<ServiceInterface>
      rowKey="id"
      columns={SERVICE_COLUMNS}
      dataSource={services}
      minWidth={TABLE_MIN_WIDTH}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: PAGE_SIZE_OPTIONS.map(String),
        showTotal: (count) => `${count} ${count === 1 ? 'service' : 'services'}`,
        onChange: onPageChange,
      }}
    />
  );
};
