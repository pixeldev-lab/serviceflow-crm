import type { Page } from '@playwright/test';

import type { ChooseSelectOptionOptionsInterface } from './types';

/**
 * Picks an option of an antd `Select` by its exact visible text. `search` is typed first for
 * searchable selects whose options load on demand (clients).
 */
export const chooseSelectOption = async (
  page: Page,
  label: string,
  option: string,
  options: ChooseSelectOptionOptionsInterface = {},
) => {
  const combobox = page.getByRole('combobox', { name: label, exact: true });

  await combobox.click();

  if (options.search) {
    await combobox.fill(options.search);
  }

  await page
    .locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')
    .getByText(option, { exact: true })
    .first()
    .click();
};
