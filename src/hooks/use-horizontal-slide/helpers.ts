import { SLIDE_OPTIONS } from './constants';

export const getLeft = (element: HTMLElement): number => element.getBoundingClientRect().left;

/** Moves the element from `fromLeft` to its place with a transform, so nothing is laid out again. */
export const slideFrom = (element: HTMLElement, fromLeft: number): Animation | null => {
  const offset = fromLeft - getLeft(element);

  if (offset === 0) {
    return null;
  }

  // Moved to the right, the element reaches past the window: no scrollbar for that time.
  element.parentElement?.animate({ overflowX: ['clip', 'clip'] }, SLIDE_OPTIONS);

  return element.animate(
    { transform: [`translateX(${offset}px)`, 'translateX(0)'] },
    SLIDE_OPTIONS,
  );
};
