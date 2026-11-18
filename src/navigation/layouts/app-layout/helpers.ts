import { SIDER_COLLAPSED_STORAGE_KEY } from './constants';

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
