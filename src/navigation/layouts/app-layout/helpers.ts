import type { GetScrollRestorationKeyFunction } from 'react-router';

import { INITIAL_LOCATION_KEY, SIDER_COLLAPSED_STORAGE_KEY } from './constants';

export const getStoredSiderCollapsed = (): boolean => {
  try {
    return window.localStorage.getItem(SIDER_COLLAPSED_STORAGE_KEY) === 'true';
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); start expanded.
    return false;
  }
};

export const storeSiderCollapsed = (isCollapsed: boolean): void => {
  try {
    window.localStorage.setItem(SIDER_COLLAPSED_STORAGE_KEY, String(isCollapsed));
  } catch {
    // The choice still applies for the current session.
  }
};

/**
 * Every page load starts on an entry with the same key, so the default key would restore
 * the last loaded page's position on another page opened by URL. The first entry is keyed
 * by its URL instead: a reload still restores, a different page opens at the top.
 */
export const getScrollRestorationKey: GetScrollRestorationKeyFunction = (location) =>
  location.key === INITIAL_LOCATION_KEY ? location.pathname + location.search : location.key;

/**
 * Whether focus is left in a closed container (its focused link is about to be hidden) or was
 * already dropped to the page body, so nothing useful has it.
 */
export const isFocusLost = (container: HTMLElement | null): boolean => {
  const { activeElement } = document;

  return (
    !activeElement || activeElement === document.body || Boolean(container?.contains(activeElement))
  );
};

/** Focuses an element after the current render (it may appear only with this state change). */
export const focusElementById = (id: string): void => {
  window.setTimeout(() => {
    document.getElementById(id)?.focus();
  });
};

/**
 * Ref callback for a dialog heading drawn in the body: names the dialog by it. antd sets
 * `aria-labelledby` only for its own `title` prop.
 */
export const labelDialogByHeading = (heading: HTMLElement | null) => {
  heading?.closest('[role="dialog"]')?.setAttribute('aria-labelledby', heading.id);
};
