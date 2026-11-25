import { expect, test } from '@playwright/test';

import type { DashboardInterface } from '../shared/types';
import { openApp } from './helpers';

test('the dashboard is never wider than the narrowest phone', async ({ page }) => {
  // The hidden table of the revenue chart is as wide as its longest amount.
  await page.route('**/api/dashboard', async (route) => {
    const response = await route.fetch();
    const dashboard = (await response.json()) as DashboardInterface;

    await route.fulfill({
      response,
      json: {
        ...dashboard,
        revenueByMonth: dashboard.revenueByMonth.map((month) => ({
          ...month,
          amountCents: month.amountCents * 10,
        })),
      },
    });
  });
  await page.setViewportSize({ width: 320, height: 700 });
  await openApp(page);
  await expect(page.getByRole('table', { name: 'Paid revenue by month' })).toBeAttached();

  const scrollWidth = await page.locator('html').evaluate((html) => html.scrollWidth);

  expect(scrollWidth).toBe(320);
});
