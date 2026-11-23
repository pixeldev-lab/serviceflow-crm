import { useSyncExternalStore } from 'react';

import { getCanHover, subscribeToCanHover } from './helpers';

/**
 * Whether the primary pointer can hover (mouse, trackpad). A touch-first tablet reports false
 * even with a trackpad attached, so it gets no tooltips either; the controls keep their labels.
 */
export const useCanHover = (): boolean => useSyncExternalStore(subscribeToCanHover, getCanHover);
