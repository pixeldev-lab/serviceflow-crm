import { type RefObject, useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

import { SCROLL_POSITIONS } from './constants';

/**
 * Returns a scrolling element to where it was when its history entry is opened again (Back from
 * a details page); the router restores the scroll of the page only.
 */
export const useScrollMemory = (ref: RefObject<HTMLElement | null>): void => {
  const { key } = useLocation();

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return undefined;
    }

    const position = SCROLL_POSITIONS.get(key);

    if (position) {
      element.scrollLeft = position.left;
      element.scrollTop = position.top;
    }

    return () => {
      SCROLL_POSITIONS.set(key, { left: element.scrollLeft, top: element.scrollTop });
    };
  }, [key, ref]);
};
