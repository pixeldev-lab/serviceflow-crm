import { PAGE_SIZE_OPTIONS } from '@shared/constants';
import type { JobListItemInterface } from '@shared/types';
import type { TableProps } from 'antd';
import type { Key } from 'react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';

import { DataTable } from '@/components';
import { pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { TABLE_MIN_WIDTH } from '../../constants';
import { getJobColumns, toSortParams, withSortOrder } from './helpers';
import styles from './styles.module.css';
import type { JobsTablePropsInterface } from './types';

export const JobsTable = (props: JobsTablePropsInterface) => {
  const {
    jobs,
    total,
    params,
    setParams,
    onPageChange,
    isFetching,
    selectedIds,
    onSelectionChange,
    onScheduleRequest,
  } = props;
  const navigate = useNavigate();
  const linkState = useOriginState('Jobs');
  const columns = useMemo(
    () => getJobColumns(linkState, onScheduleRequest),
    [linkState, onScheduleRequest],
  );

  const handleChange: TableProps<JobListItemInterface>['onChange'] = (
    _pagination,
    _filters,
    sorter,
    extra,
  ) => {
    if (extra.action === 'sort') {
      setParams(toSortParams(sorter));
    }
  };

  const handleSelectionChange = (keys: Key[]) => {
    onSelectionChange(keys.map(String));
  };

  const getRowProps = (job: JobListItemInterface) => ({
    className: styles.row,
    onClick: () => {
      void navigate(buildPath.jobDetails(job.id), { state: linkState });
    },
  });

  return (
    <DataTable<JobListItemInterface>
      rowKey="id"
      className={styles.table}
      columns={withSortOrder(columns, params)}
      dataSource={jobs}
      minWidth={TABLE_MIN_WIDTH}
      loading={isFetching}
      onChange={handleChange}
      onRow={getRowProps}
      showSorterTooltip={false}
      rowSelection={{
        selectedRowKeys: selectedIds,
        onChange: handleSelectionChange,
        preserveSelectedRowKeys: true,
        columnWidth: 48,
      }}
      pagination={{
        current: params.page,
        pageSize: params.pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: PAGE_SIZE_OPTIONS.map(String),
        showTotal: (count) => pluralize(count, 'job'),
        onChange: onPageChange,
      }}
    />
  );
};
