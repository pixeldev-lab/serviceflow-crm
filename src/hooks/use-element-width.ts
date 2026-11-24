import { type RefObject, useLayoutEffect, useState } from 'react';

/** Content width of the element, known before the first paint; 0 until it is measured. */
export const useElementWidth = (ref: RefObject<HTMLElement | null>): number => {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return undefined;
    }

    const measure = () => {
      setWidth(element.clientWidth);
    };
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [ref]);

  return width;
};
