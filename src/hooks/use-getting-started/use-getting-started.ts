import { useCallback, useMemo, useSyncExternalStore } from 'react';

import { useWorkspaceQuery } from '@/api';

import { useToast } from '../use-toast';
import { GETTING_STARTED_STEPS } from './constants';
import {
  getStoredState,
  subscribeToStoredState,
  toWorkspaceState,
  writeStoredState,
} from './helpers';
import type {
  GettingStartedPanelType,
  GettingStartedStateInterface,
  GettingStartedStepIdType,
} from './types';

const getServerState = () => null;

/**
 * The "Getting started" checklist: which key flows the visitor has done in this workspace and
 * whether the checklist card is open. Kept in the browser, per workspace.
 */
export const useGettingStarted = () => {
  const { data: workspace } = useWorkspaceQuery();
  const workspaceId = workspace?.id ?? '';
  const stored = useSyncExternalStore(subscribeToStoredState, getStoredState, getServerState);
  const state = useMemo(() => toWorkspaceState(stored, workspaceId), [stored, workspaceId]);
  const toast = useToast();

  const update = useCallback(
    (patch: Partial<GettingStartedStateInterface>) => {
      writeStoredState({ ...toWorkspaceState(getStoredState(), workspaceId), ...patch });
    },
    [workspaceId],
  );

  const setPanel = useCallback(
    (panel: GettingStartedPanelType) => {
      update({ panel });
    },
    [update],
  );

  /** Records a finished flow once; tells the visitor what is next, or opens "All set". */
  const completeStep = useCallback(
    (stepId: GettingStartedStepIdType) => {
      const current = toWorkspaceState(getStoredState(), workspaceId);

      if (current.completed.includes(stepId)) {
        return;
      }

      const completed = [...current.completed, stepId];
      const nextStep = GETTING_STARTED_STEPS.find((step) => !completed.includes(step.id));
      const isDismissed = current.panel === 'dismissed';

      update({ completed, panel: !nextStep && !isDismissed ? 'open' : current.panel });

      if (nextStep && !isDismissed) {
        toast.info(
          `Getting started: ${completed.length} of ${GETTING_STARTED_STEPS.length} done. Next: ${nextStep.title}.`,
        );
      }
    },
    [toast, update, workspaceId],
  );

  const resetProgress = useCallback(() => {
    update({ completed: [] });
  }, [update]);

  return {
    completedSteps: state.completed,
    completedCount: state.completed.length,
    totalCount: GETTING_STARTED_STEPS.length,
    isComplete: state.completed.length === GETTING_STARTED_STEPS.length,
    panel: state.panel,
    setPanel,
    completeStep,
    resetProgress,
  };
};
