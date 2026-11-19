import type { KeyboardEvent } from 'react';

/**
 * `onKeyDown` for date and time pickers inside a form. The picker applies typed text on Enter,
 * but the browser would then submit the form with the old value (implicit submission), so Enter
 * only applies the value here and the form is sent with its button.
 */
export const preventEnterSubmit = (event: KeyboardEvent<HTMLElement>) => {
  if (event.key === 'Enter') {
    event.preventDefault();
  }
};
