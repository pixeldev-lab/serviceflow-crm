import { App, Spin, Typography } from 'antd';

import {
  useAddedPhotosSync,
  useExpiredWorkspaceError,
  useWorkspaceQuery,
  useWorkspaceSync,
} from '@/api';
import { ErrorState } from '@/components';

import { FullScreenState } from '../full-screen-state';
import { WorkspaceExpired } from './components';
import type { WorkspaceGatePropsInterface } from './types';

/**
 * Waits for the visitor's workspace before rendering the app. Without it, parallel
 * first-visit requests would each create their own workspace.
 */
export const WorkspaceGate = (props: WorkspaceGatePropsInterface) => {
  const { children } = props;
  const { isPending, isError, error, refetch, isRefetching } = useWorkspaceQuery();
  const expiredError = useExpiredWorkspaceError();

  useWorkspaceSync();
  useAddedPhotosSync();

  const handleRetry = () => {
    void refetch();
  };

  if (expiredError) {
    return <WorkspaceExpired error={expiredError} />;
  }

  if (isPending) {
    return (
      <FullScreenState isBusy>
        <Spin size="large" />
        <Typography.Text type="secondary">Preparing your demo workspace…</Typography.Text>
      </FullScreenState>
    );
  }

  if (isError) {
    return (
      <FullScreenState>
        <ErrorState error={error} onRetry={handleRetry} isRetrying={isRefetching} />
      </FullScreenState>
    );
  }

  // Dialogs and toasts of the pages go with them when the workspace expires (a dialog that closes
  // with its animation would take the focus from the screen that replaced the app).
  return <App>{children}</App>;
};
