import { Typography } from 'antd';

import { pluralize } from '@/helpers';

import { JobsBulkActions } from '../jobs-bulk-actions';
import styles from './styles.module.css';
import type { JobsSelectionBarPropsInterface } from './types';

/** Sticky bottom bar in mobile selection mode. */
export const JobsSelectionBar = (props: JobsSelectionBarPropsInterface) => {
  const { selectedIds, team, onDone } = props;

  return (
    <div className={styles.bar} role="region" aria-label="Bulk actions">
      <Typography.Text strong>
        {selectedIds.length > 0
          ? `${pluralize(selectedIds.length, 'job')} selected`
          : 'Select jobs'}
      </Typography.Text>
      {selectedIds.length > 0 && (
        <JobsBulkActions jobIds={selectedIds} team={team} onDone={onDone} isCompact />
      )}
    </div>
  );
};
