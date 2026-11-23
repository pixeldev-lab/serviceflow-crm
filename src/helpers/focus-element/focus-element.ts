import { DIALOG_CLOSE_MS } from './constants';

/**
 * Focuses on the next task: the element may appear only with this state change, or a closing
 * dialog or menu may still hold the focus.
 */
export const focusElementById = (id: string) => {
  window.setTimeout(() => {
    document.getElementById(id)?.focus();
  });
};

/**
 * The same after a closing dialog is gone, unless the user has focused something else. An element
 * that has left the page meanwhile gives the focus to the page heading.
 */
export const focusElementIfLost = (id: string) => {
  window.setTimeout(() => {
    if (document.activeElement === document.body) {
      const element = document.getElementById(id);

      if (element) {
        element.focus();
      } else {
        // The view keeps its place: the heading may be far above a scrolled list.
        document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
      }
    }
  }, DIALOG_CLOSE_MS);
};
