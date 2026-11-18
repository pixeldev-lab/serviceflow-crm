import { useMemo } from 'react';
import { useLocation } from 'react-router';

import { toBackLinkState } from './helpers';
import type { BackLinkInterface } from './types';

/**
 * Back link of a details or form page: returns to where the page was opened from
 * (route state from `useOriginState`), or to the default list when there is no state
 * (direct open, shared link).
 */
export const useBackLink = (defaultPath: string, defaultLabel: string): BackLinkInterface => {
  const location = useLocation();

  return useMemo(() => {
    const routeState = toBackLinkState(location.state);
    const from = routeState?.from;

    if (!from) {
      return { path: defaultPath, label: defaultLabel };
    }

    return { path: from.path, label: from.label, state: from.state, routeState };
  }, [defaultLabel, defaultPath, location.state]);
};
