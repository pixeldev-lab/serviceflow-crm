import { App } from 'antd';
import { useCallback } from 'react';

import { getScheduleOverlapContent, getScheduleOverlapTitle } from './helpers';
import type { ConfirmScheduleOverlapType } from './types';

/**
 * Asks whether to keep a slot that overlaps other jobs of the crew (409 `SCHEDULE_OVERLAP`, or
 * found in the cached schedule). Closing the dialog counts as "no".
 */
export const useConfirmScheduleOverlap = (): ConfirmScheduleOverlapType => {
  const { modal } = App.useApp();

  return useCallback<ConfirmScheduleOverlapType>(
    (overlap) =>
      new Promise((resolve) => {
        void modal.confirm({
          title: getScheduleOverlapTitle(overlap),
          content: getScheduleOverlapContent(overlap),
          okText: 'Schedule anyway',
          cancelText: 'Cancel',
          width: 460,
          onOk: () => resolve(true),
          onCancel: () => resolve(false),
        });
      }),
    [modal],
  );
};
