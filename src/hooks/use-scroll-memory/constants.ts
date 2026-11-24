import type { ScrollPositionInterface } from './types';

/** Positions by history entry; kept in memory, so a page load starts over. */
export const SCROLL_POSITIONS = new Map<string, ScrollPositionInterface>();
