import { App } from 'antd';
import { useCallback } from 'react';

import { useResetWorkspaceMutation } from '@/api';

import { useGettingStarted } from './use-getting-started';
import { useToast } from './use-toast';

/** Asks for confirmation, then replaces the visitor's data with a fresh copy of the demo. */
export const useResetDemoData = () => {
  const { modal } = App.useApp();
  const toast = useToast();
  const { mutateAsync } = useResetWorkspaceMutation();
  const { resetProgress } = useGettingStarted();

  return useCallback(() => {
    void modal.confirm({
      title: 'Reset demo data?',
      content: 'All your changes will be replaced with fresh demo data. This cannot be undone.',
      okText: 'Reset data',
      okButtonProps: { danger: true },
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await mutateAsync();
          // The demo data starts over, so does the checklist.
          resetProgress();
          toast.success('Demo data has been reset.');
        } catch (error) {
          toast.error(error);
        }
      },
    });
  }, [modal, mutateAsync, resetProgress, toast]);
};
