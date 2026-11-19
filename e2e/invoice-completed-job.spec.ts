import { expect, type Page, test } from '@playwright/test';

import { openApp, parseMoney } from './helpers';

const readRevenue = async (page: Page) => {
  const text = await page.getByRole('link', { name: /^Revenue this month/ }).textContent();

  return { cents: parseMoney(text), payments: Number(text?.match(/(\d+) payments?/)?.[1] ?? 0) };
};

// Flow 2: statuses → Completed → invoice → paid → the dashboard reflects the payment.
test('a completed and paid job adds to the revenue on the dashboard', async ({ page }) => {
  await openApp(page, '/');

  const before = await readRevenue(page);

  await page.goto('/jobs?status=in_progress');
  await page.getByRole('table').getByRole('row').getByRole('link').first().click();

  const heading = page.getByRole('heading', { level: 1 });

  await expect(heading.getByRole('button', { name: /^Status: In progress/ })).toBeVisible();
  // The status changes optimistically; wait for the server before the next step.
  const statusSaved = page.waitForResponse(
    (response) => response.url().endsWith('/status') && response.ok(),
  );

  await page.getByRole('button', { name: /Complete job/ }).click();
  await statusSaved;
  // Completed is final: the status shows as a plain tag.
  await expect(heading).toContainText('Completed');

  await page
    .getByRole('button', { name: /Create invoice/ })
    .first()
    .click(); // header action (the Invoice card has one too)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/INV-\d+/);
  await page.getByRole('button', { name: /Mark as sent/ }).click();

  await page.getByRole('button', { name: /Mark as paid/ }).click();

  const dialog = page.getByRole('dialog', { name: /as paid$/ });
  const total = parseMoney(await dialog.getByText(/Record a payment of/).textContent());

  // The payment date defaults to today.
  await dialog.getByRole('button', { name: 'Mark as paid' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Paid');

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Dashboard' })
    .click();

  await expect
    .poll(() => readRevenue(page))
    .toEqual({ cents: before.cents + total, payments: before.payments + 1 });
});
