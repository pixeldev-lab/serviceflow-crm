import { useCallback, useState } from 'react';

import { useWorkspaceKey } from '@/api';

import type { WorkspaceStateType, WorkspaceValueInterface } from './types';

/**
 * State that holds a loaded record, e.g. the one a dialog is open for. A reset (made in another
 * tab, too) drops it, so nothing from before the reset can be saved after it.
 */
export const useWorkspaceState = <ValueType>(): WorkspaceStateType<ValueType> => {
  const workspaceKey = useWorkspaceKey();
  const [state, setState] = useState<WorkspaceValueInterface<ValueType>>({
    workspaceKey,
    value: null,
  });

  const setValue = useCallback(
    (value: ValueType | null) => {
      setState({ workspaceKey, value });
    },
    [workspaceKey],
  );

  return [state.workspaceKey === workspaceKey ? state.value : null, setValue];
};
