import { App } from 'antd';
import { useMemo } from 'react';

import { isWorkspaceExpiredError } from '@/api';
import { getErrorMessage } from '@/helpers';

/** Consistent toasts: success messages and API errors in one place. */
export const useToast = () => {
  const { message } = App.useApp();

  return useMemo(
    () => ({
      success: (content: string) => {
        void message.success(content);
      },
      info: (content: string) => {
        void message.info(content);
      },
      error: (error: unknown) => {
        // The whole app gives way to one screen then.
        if (!isWorkspaceExpiredError(error)) {
          void message.error(getErrorMessage(error));
        }
      },
    }),
    [message],
  );
};
