import { type RefObject, useEffect, useState } from 'react';

import { getFitHeight } from './helpers';

/** Height that makes the element end at the bottom of the window, at least `minHeight`. */
export const useFitHeight = (ref: RefObject<HTMLElement | null>, minHeight: number): number => {
  const [height, setHeight] = useState(minHeight);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return undefined;
    }

    const updateHeight = () => {
      setHeight(getFitHeight(element, minHeight));
    };

    // Fires once on observe and again whenever the layout above changes.
    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(document.body);
    window.addEventListener('resize', updateHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, [minHeight, ref]);

  return height;
};
