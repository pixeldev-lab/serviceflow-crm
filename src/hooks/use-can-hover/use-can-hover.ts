import { useSyncExternalStore } from 'react';

import { CAN_HOVER_QUERY } from './constants';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(CAN_HOVER_QUERY);
  query.addEventListener('change', onChange);

  return () => {
    query.removeEventListener('change', onChange);
  };
};

const getSnapshot = () => window.matchMedia(CAN_HOVER_QUERY).matches;

/**
 * Whether the primary pointer can hover (mouse, trackpad). A touch-first tablet reports false
 * even with a trackpad attached, so it gets no tooltips either; the controls keep their labels.
 */
export const useCanHover = (): boolean => useSyncExternalStore(subscribe, getSnapshot);
