import { PAGE_SIZE_OPTIONS } from '@shared/constants';
import { Table } from 'antd';

import { SERVICE_COLUMNS } from './constants';
import type { ServiceCatalogTablePropsInterface } from './types';

export const ServiceCatalogTable = (props: ServiceCatalogTablePropsInterface) => {
  const { services, total, page, pageSize, onPageChange } = props;

  return (
    <Table
      rowKey="id"
      columns={SERVICE_COLUMNS}
      dataSource={services}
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
