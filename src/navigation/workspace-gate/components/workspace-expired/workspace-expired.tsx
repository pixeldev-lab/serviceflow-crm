import { Button, Modal } from 'antd';
import { useEffect } from 'react';

import { useRestartWorkspaceMutation } from '@/api';
import { ErrorState } from '@/components';
import { focusPageHeading } from '@/helpers';

import { FullScreenState } from '../../../full-screen-state';
import { openDashboard } from '../../../router';
import type { WorkspaceExpiredPropsInterface } from './types';

/** Takes the place of the app when the visitor's demo data is gone: the only way on is a new copy. */
export const WorkspaceExpired = (props: WorkspaceExpiredPropsInterface) => {
  const { error } = props;
  const { mutateAsync, isPending, error: startError } = useRestartWorkspaceMutation(openDashboard);

  // Confirm dialogs live above the app, so they would stay open over this screen.
  useEffect(() => {
    Modal.destroyAll();
  }, []);

  const handleStart = () => {
    // A callback of `mutate` would be lost: the new session unmounts this screen. An error is shown
    // from the mutation's state.
    mutateAsync().then(focusPageHeading, () => undefined);
  };

  return (
    <FullScreenState>
      <ErrorState
        error={startError ?? error}
        action={
          <Button type="primary" autoFocus loading={isPending} onClick={handleStart}>
            Start again
          </Button>
        }
      />
    </FullScreenState>
  );
};
