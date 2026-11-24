import { App } from 'antd';
import { useCallback } from 'react';

import { formatDate } from '@/helpers';

import type { ConfirmEarlyStartType } from './types';

/**
 * Asks before a job is started ahead of its day (`isEarlyStart`). Closing the dialog counts as
 * "no". The second button is not "Cancel": for jobs that is also a status.
 */
export const useConfirmEarlyStart = (): ConfirmEarlyStartType => {
  const { modal } = App.useApp();

  return useCallback<ConfirmEarlyStartType>(
    ({ jobNumber, scheduledDate }) =>
      new Promise((resolve) => {
        void modal.confirm({
          title: `Start job #${jobNumber} early?`,
          content: `It is scheduled for ${formatDate(scheduledDate)}.`,
          okText: 'Start job',
          cancelText: 'Keep scheduled',
          onOk: () => resolve(true),
          onCancel: () => resolve(false),
        });
      }),
    [modal],
  );
};
