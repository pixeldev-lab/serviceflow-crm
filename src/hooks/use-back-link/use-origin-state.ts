import { useMemo } from 'react';
import { useLocation } from 'react-router';

import { toBackLinkState } from './helpers';
import type { BackLinkStateInterface } from './types';

/**
 * Route state for links that leave the current page, so the next page's back link
 * returns here (with the same search) under `label`.
 */
export const useOriginState = (label: string): BackLinkStateInterface => {
  const { pathname, search, state } = useLocation();

  return useMemo(
    () => ({ from: { path: `${pathname}${search}`, label, state: toBackLinkState(state) } }),
    [label, pathname, search, state],
  );
};
