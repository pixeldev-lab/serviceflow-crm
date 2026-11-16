import { App } from 'antd';
import { useMemo } from 'react';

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
        void message.error(getErrorMessage(error));
      },
    }),
    [message],
  );
};
