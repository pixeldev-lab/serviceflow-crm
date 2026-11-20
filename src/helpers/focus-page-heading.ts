/**
 * For an action whose button disappears with the change it makes (Mark as sent, Mark as paid,
 * Undo payment): focus would fall to `body`, so it goes to the page `h1`, which shows the new
 * state. Runs after the current task, when a closing dialog has released focus.
 */
export const focusPageHeading = () => {
  window.setTimeout(() => {
    document.querySelector<HTMLElement>('main h1')?.focus();
  });
};
