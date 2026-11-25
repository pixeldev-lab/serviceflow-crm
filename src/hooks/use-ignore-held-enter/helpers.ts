import { ACTIVATED_BY_ENTER } from './constants';

export const ignoreHeldEnter = (event: KeyboardEvent) => {
  const isHeldEnter = event.key === 'Enter' && event.repeat;

  if (isHeldEnter && event.target instanceof Element && event.target.closest(ACTIVATED_BY_ENTER)) {
    // No click of a button, and no key handler of a menu item or card.
    event.preventDefault();
    event.stopImmediatePropagation();
  }
};
