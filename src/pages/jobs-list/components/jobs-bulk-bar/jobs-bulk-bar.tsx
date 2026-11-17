import { Button, Typography } from 'antd';

import { pluralize } from '@/helpers';

import { JobsBulkActions } from '../jobs-bulk-actions';
import styles from './styles.module.css';
import type { JobsBulkBarPropsInterface } from './types';

export const JobsBulkBar = (props: JobsBulkBarPropsInterface) => {
  const { selectedIds, team, onClear } = props;

  return (
    <div className={styles.bar} role="region" aria-label="Bulk actions">
      <Typography.Text strong>{pluralize(selectedIds.length, 'job')} selected</Typography.Text>
      <JobsBulkActions jobIds={selectedIds} team={team} onDone={onClear} />
      <Button type="link" onClick={onClear} className={styles.clear}>
        Clear selection
      </Button>
    </div>
  );
};
