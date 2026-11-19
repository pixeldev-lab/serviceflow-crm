import { expect, test } from '@playwright/test';

import { openApp } from './helpers';

const DEMO_COMPANY = 'GreenLeaf Landscaping';
const CHANGED_COMPANY = 'Bluebonnet Lawn Care';

// Flow 5: reset demo data.
test('resetting demo data brings back the original workspace', async ({ page }) => {
  await openApp(page, '/settings');

  const companyName = page.getByRole('textbox', { name: 'Company name' });

  await expect(companyName).toHaveValue(DEMO_COMPANY);
  await companyName.fill(CHANGED_COMPANY);
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  await page.reload();
  await expect(companyName).toHaveValue(CHANGED_COMPANY);

  await page.getByRole('tab', { name: 'Preferences' }).click();
  await page.getByRole('button', { name: /Reset demo data/ }).click();

  const dialog = page.getByRole('dialog', { name: 'Reset demo data?' });

  await dialog.getByRole('button', { name: 'Reset data' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('tab', { name: 'Company' }).click();
  await expect(companyName).toHaveValue(DEMO_COMPANY);
  // The reset is stored on the server, not only in the page cache.
  await page.reload();
  await expect(companyName).toHaveValue(DEMO_COMPANY);
});
