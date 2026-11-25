import { useSyncExternalStore } from 'react';

import { type ApiRequestError, isWorkspaceExpiredError } from './api-request-error';

/** The workspace this tab was opened with; sent with every request. */
let workspaceId: string | null = null;
let expiredError: ApiRequestError | null = null;

const listeners = new Set<VoidFunction>();

const subscribe = (listener: VoidFunction) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const setExpiredError = (error: ApiRequestError | null) => {
  expiredError = error;
  listeners.forEach((listener) => listener());
};

export const getSessionWorkspaceId = () => workspaceId;

/** Starts working with a workspace: the next requests carry its id. */
export const startWorkspaceSession = (id: string) => {
  workspaceId = id;

  if (expiredError) {
    setExpiredError(null);
  }
};

/** Remembers that the workspace is gone, unless the request belonged to an earlier one. */
export const reportRequestError = (error: ApiRequestError, requestWorkspaceId: string | null) => {
  if (isWorkspaceExpiredError(error) && requestWorkspaceId === workspaceId && !expiredError) {
    setExpiredError(error);
  }
};

/** The answer that said the workspace is gone, or null while it is fine. */
export const useExpiredWorkspaceError = () => useSyncExternalStore(subscribe, () => expiredError);
