/**
 * Ref callback for the modal heading: names the dialog by it. antd sets `aria-labelledby` only
 * for its own `title` prop, and this modal draws the heading in the body, below the illustration.
 */
export const labelDialogByHeading = (heading: HTMLElement | null) => {
  heading?.closest('[role="dialog"]')?.setAttribute('aria-labelledby', heading.id);
};
