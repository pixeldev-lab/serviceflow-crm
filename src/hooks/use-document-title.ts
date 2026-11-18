import { useEffect } from 'react';

import { APP_NAME } from '@/constants';

/** Sets the browser tab title ("Jobs · ServiceFlow"); back to the app name on unmount. */
export const useDocumentTitle = (title?: string) => {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;

    return () => {
      document.title = APP_NAME;
    };
  }, [title]);
};
