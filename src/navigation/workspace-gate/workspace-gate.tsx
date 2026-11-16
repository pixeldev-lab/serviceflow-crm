import { Spin, Typography } from 'antd';

import { useWorkspaceQuery } from '@/api';
import { ErrorState } from '@/components';

import styles from './styles.module.css';
import type { WorkspaceGatePropsInterface } from './types';

/**
 * Waits for the visitor's workspace before rendering the app. Without it, parallel
 * first-visit requests would each create their own workspace.
 */
export const WorkspaceGate = (props: WorkspaceGatePropsInterface) => {
  const { children } = props;
  const { isPending, isError, error, refetch, isRefetching } = useWorkspaceQuery();

  const handleRetry = () => {
    void refetch();
  };

  if (isPending) {
    return (
      <div className={styles.screen} aria-busy="true">
        <Spin size="large" />
        <Typography.Text type="secondary">Preparing your demo workspace…</Typography.Text>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={styles.screen}>
        <ErrorState error={error} onRetry={handleRetry} isRetrying={isRefetching} />
      </div>
    );
  }

  return children;
};
