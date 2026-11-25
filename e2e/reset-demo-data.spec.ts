import { expect, test } from '@playwright/test';

import { openApp } from './helpers';

const DEMO_COMPANY = 'GreenLeaf Landscaping';
const CHANGED_COMPANY = 'Bluebonnet Lawn Care';

// Flow 5: reset demo data.
test('resetting demo data brings back the original workspace', async ({ page }) => {
  await openApp(page, '/settings');

  const companyName = page.getByRole('textbox', { name: 'Company name' });
  // The sidebar shows the company name from the profile under the logo.
  const sidebarLogo = page.getByRole('link', { name: 'ServiceFlow home' });

  await expect(companyName).toHaveValue(DEMO_COMPANY);
  await expect(sidebarLogo).toContainText(DEMO_COMPANY);
  await companyName.fill(CHANGED_COMPANY);
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeHidden();
  await expect(sidebarLogo).toContainText(CHANGED_COMPANY);
  await page.reload();
  await expect(companyName).toHaveValue(CHANGED_COMPANY);

  await page.getByRole('tab', { name: 'Preferences' }).click();
  await page.getByRole('button', { name: /Reset demo data/ }).click();

  const dialog = page.getByRole('dialog', { name: 'Reset demo data?' });

  await dialog.getByRole('button', { name: 'Reset data' }).click();
  await expect(dialog).toBeHidden();

  await expect(sidebarLogo).toContainText(DEMO_COMPANY);
  await page.getByRole('tab', { name: 'Company' }).click();
  await expect(companyName).toHaveValue(DEMO_COMPANY);
  // The reset is stored on the server, not only in the page cache.
  await page.reload();
  await expect(companyName).toHaveValue(DEMO_COMPANY);
});

test('Enter held on the reset button does not answer the question it opens', async ({ page }) => {
  await openApp(page, '/settings/preferences');

  const resets: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') {
      resets.push(request.url());
    }
  });

  const dialog = page.getByRole('dialog', { name: 'Reset demo data?' });
  const confirmButton = dialog.getByRole('button', { name: 'Reset data' });

  await page.getByRole('button', { name: /Reset demo data/ }).focus();
  await page.keyboard.down('Enter');
  await expect(confirmButton).toBeFocused();

  // Playwright sends every further `down` as a repeat of the held key.
  for (let press = 0; press < 10; press += 1) {
    await page.keyboard.down('Enter');
  }

  await page.keyboard.up('Enter');
  await expect(confirmButton).toBeVisible();
  expect(resets).toEqual([]);

  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  expect(resets).toHaveLength(1);
});
