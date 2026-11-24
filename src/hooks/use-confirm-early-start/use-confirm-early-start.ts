import { App } from 'antd';
import { useCallback } from 'react';

import { getEarlyStartDialog } from './helpers';
import type { ConfirmEarlyStartType } from './types';

/**
 * Asks before jobs are started ahead of their day (`isEarlyStart`). Closing the dialog counts as
 * "no".
 */
export const useConfirmEarlyStart = (): ConfirmEarlyStartType => {
  const { modal } = App.useApp();

  return useCallback<ConfirmEarlyStartType>(
    (start) =>
      new Promise((resolve) => {
        void modal.confirm({
          ...getEarlyStartDialog(start),
          onOk: () => resolve(true),
          onCancel: () => resolve(false),
        });
      }),
    [modal],
  );
};
