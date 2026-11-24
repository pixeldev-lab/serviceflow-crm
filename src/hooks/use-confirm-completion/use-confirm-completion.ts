import { App } from 'antd';
import { useCallback } from 'react';

import { getCompletionDialog } from './helpers';
import type { ConfirmCompletionType } from './types';

/** Asks before jobs are completed, which is final. Closing the dialog counts as "no". */
export const useConfirmCompletion = (): ConfirmCompletionType => {
  const { modal } = App.useApp();

  return useCallback<ConfirmCompletionType>(
    (completion) =>
      new Promise((resolve) => {
        void modal.confirm({
          ...getCompletionDialog(completion),
          onOk: () => resolve(true),
          onCancel: () => resolve(false),
        });
      }),
    [modal],
  );
};
