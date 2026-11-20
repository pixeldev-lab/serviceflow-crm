import { z } from 'zod';

import {
  GETTING_STARTED_PANEL_STATES,
  GETTING_STARTED_STEP_IDS,
  GETTING_STARTED_STORAGE_KEY,
} from './constants';
import type { GettingStartedListenerType, GettingStartedStateInterface } from './types';

const storedStateSchema = z.object({
  workspaceId: z.string(),
  completed: z.array(z.enum(GETTING_STARTED_STEP_IDS)),
  panel: z.enum(GETTING_STARTED_PANEL_STATES),
});

const listeners = new Set<GettingStartedListenerType>();

/** Used when storage is unavailable (private mode, blocked site data): progress lasts the visit. */
let memoryValue: string | null = null;
let lastRawValue: string | null | undefined;
let lastState: GettingStartedStateInterface | null = null;

const readRawValue = (): string | null => {
  try {
    return window.localStorage.getItem(GETTING_STARTED_STORAGE_KEY);
  } catch {
    return memoryValue;
  }
};

export const parseStoredState = (value: string | null): GettingStartedStateInterface | null => {
  if (!value) {
    return null;
  }

  try {
    const result = storedStateSchema.safeParse(JSON.parse(value));

    return result.success ? result.data : null;
  } catch {
    return null;
  }
};

/** Stable between changes, as `useSyncExternalStore` needs. */
export const getStoredState = (): GettingStartedStateInterface | null => {
  const rawValue = readRawValue();

  if (rawValue !== lastRawValue) {
    lastRawValue = rawValue;
    lastState = parseStoredState(rawValue);
  }

  return lastState;
};

export const writeStoredState = (state: GettingStartedStateInterface): void => {
  const value = JSON.stringify(state);

  memoryValue = value;

  try {
    window.localStorage.setItem(GETTING_STARTED_STORAGE_KEY, value);
  } catch {
    // Kept in memory for this visit.
  }

  listeners.forEach((listener) => listener());
};

/** Re-renders on own writes and on changes from other tabs. */
export const subscribeToStoredState = (listener: GettingStartedListenerType) => {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === GETTING_STARTED_STORAGE_KEY || event.key === null) {
      listener();
    }
  };

  listeners.add(listener);
  window.addEventListener('storage', handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
};

/** The stored progress when it belongs to this workspace, otherwise a fresh start. */
export const toWorkspaceState = (
  stored: GettingStartedStateInterface | null,
  workspaceId: string,
): GettingStartedStateInterface =>
  stored?.workspaceId === workspaceId ? stored : { workspaceId, completed: [], panel: 'collapsed' };
