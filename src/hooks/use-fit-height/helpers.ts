import { FIT_BOTTOM_OFFSET } from './constants';

/** Uses document coordinates, so the result does not change while the page itself is scrolled. */
export const getFitHeight = (element: HTMLElement, minHeight: number): number => {
  const documentTop = element.getBoundingClientRect().top + window.scrollY;

  return Math.max(minHeight, Math.floor(window.innerHeight - documentTop - FIT_BOTTOM_OFFSET));
};
