import { expect, test } from '@playwright/test';

import { openApp, parseMoney } from './helpers';

// Flow 3: find a client and review their history and lifetime value.
test('a client found by search shows their history and lifetime value', async ({ page }) => {
  await openApp(page, '/');
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Clients' })
    .click();

  await page.getByRole('textbox', { name: /Search/ }).fill('Riverside');
  await expect(page).toHaveURL(/search=Riverside/);

  const rows = page
    .getByRole('table')
    .getByRole('row')
    .filter({ has: page.getByRole('link') });

  await expect(rows).toHaveCount(1);
  await rows.getByRole('link', { name: 'Riverside Office Park' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Riverside Office Park');
  await expect(page.getByText('2 Properties')).toBeVisible();

  const stat = (label: string) =>
    page.locator('.ant-card').filter({ hasText: new RegExp(`^${label}`) });
  const jobsCount = Number(await stat('Jobs').locator('span').nth(1).textContent());
  const jobHistory = page.locator('.ant-card').filter({ hasText: /^Job history/ });

  expect(jobsCount).toBeGreaterThan(0);
  await expect(jobHistory.getByRole('link', { name: /#\d+/ })).toHaveCount(jobsCount);

  // Lifetime value is the sum of the client's paid invoices.
  const paidInvoices = page.getByRole('link', { name: /^INV-\d+ Paid .* Paid \$/ });
  const paidTotal = (await paidInvoices.allTextContents()).reduce(
    (sum, text) => sum + parseMoney(text.slice(text.lastIndexOf('$'))),
    0,
  );

  expect(paidTotal).toBeGreaterThan(0);
  expect(parseMoney(await stat('Lifetime value').textContent())).toBe(paidTotal);
});
