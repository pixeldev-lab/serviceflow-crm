import { App } from 'antd';
import { useEffect } from 'react';
import { useBlocker } from 'react-router';

/**
 * Asks before leaving a form with unsaved changes: in-app navigation shows a confirm dialog,
 * closing or reloading the tab shows the browser prompt.
 */
export const useUnsavedChangesGuard = (isDirty: boolean) => {
  const { modal } = App.useApp();
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (blocker.state !== 'blocked') {
      return undefined;
    }

    const confirm = modal.confirm({
      title: 'Discard unsaved changes?',
      content: 'You have changes that are not saved yet. They will be lost if you leave.',
      okText: 'Discard changes',
      okButtonProps: { danger: true },
      cancelText: 'Keep editing',
      onOk: () => {
        blocker.proceed();
      },
      onCancel: () => {
        blocker.reset();
      },
    });

    // The form may go without an answer (a reset in another tab): its blocker is gone then.
    return () => {
      confirm.destroy();
    };
  }, [blocker, modal]);

  useEffect(() => {
    if (!isDirty) {
      return undefined;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);
};
