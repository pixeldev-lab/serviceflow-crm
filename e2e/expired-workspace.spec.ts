import { expect, test } from '@playwright/test';

import { openApp } from './helpers';

// The visitor's time is over (here: the cookie ends with the workspace) while a tab is open.
test('an open tab of an expired workspace starts again on the dashboard', async ({
  page,
  context,
}) => {
  await openApp(page, '/settings');
  await page.getByRole('textbox', { name: 'Company name' }).fill('Never saved');
  await context.clearCookies();
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Your demo data has expired')).toBeVisible();
  await expect(page.locator('.ant-message-notice')).toHaveCount(0);
  const startButton = page.getByRole('button', { name: 'Start again' });
  await expect(startButton).toBeFocused();
  expect(await context.cookies()).toEqual([]);

  await startButton.press('Enter');
  await expect(
    page.getByRole('heading', { level: 1, name: /Dashboard|morning|afternoon|evening/ }),
  ).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
  expect(await context.cookies()).toHaveLength(1);
});

test('a tab of an earlier workspace cannot write into the new one', async ({ page, context }) => {
  await openApp(page, '/settings');
  await page.getByRole('textbox', { name: 'Company name' }).fill('Old tab');
  await context.clearCookies();
  const newTab = await context.newPage();
  await openApp(newTab, '/settings');
  const companyName = newTab.getByRole('textbox', { name: 'Company name' });
  await expect(companyName).not.toHaveValue('');
  const original = await companyName.inputValue();

  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Your demo data has expired')).toBeVisible();
  await newTab.reload();
  await expect(companyName).toHaveValue(original);

  // The old tab joins the new workspace instead of making a third one.
  const [cookie] = await context.cookies();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect((await context.cookies())[0]?.value).toBe(cookie?.value);
});
