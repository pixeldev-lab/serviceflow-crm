import { type RefObject, useLayoutEffect, useState } from 'react';

import { observeLayout } from '@/helpers';

import { getFitHeight } from './helpers';

/** Height that makes the element end at the bottom of the window, at least `minHeight`. */
export const useFitHeight = (ref: RefObject<HTMLElement | null>, minHeight: number): number => {
  const [height, setHeight] = useState(minHeight);

  // Before paint, so the element never shows the minimum height first.
  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return undefined;
    }

    return observeLayout(element, () => {
      setHeight(getFitHeight(element, minHeight));
    });
  }, [minHeight, ref]);

  return height;
};
