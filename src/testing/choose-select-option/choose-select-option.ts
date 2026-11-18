import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';

/** Opens an antd Select by its label and clicks an option by its text. */
export const chooseSelectOption = async (user: UserEvent, label: string, option: string) => {
  const combobox = screen.getByRole('combobox', { name: label });

  await user.click(combobox);

  // antd renders a hidden accessible list next to the visible one; click the visible option
  // of this select's dropdown (closed dropdowns stay in the DOM).
  const dropdown = await waitFor(() => {
    const listbox = document.getElementById(combobox.getAttribute('aria-controls') ?? '');
    const element = listbox?.closest<HTMLElement>('.ant-select-dropdown');

    if (!element) {
      throw new Error(`The list of "${label}" is not open`);
    }

    return element;
  });

  await user.click(await within(dropdown).findByTitle(option));
};
