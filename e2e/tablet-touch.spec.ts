import { expect, type Page, test } from '@playwright/test';

import { openApp, swipe } from './helpers';

test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true });

// e2e code has no DOM globals (`window`), so these expressions are strings.
const getTableScroll = (page: Page) =>
  page.evaluate<number>("document.querySelector('.ant-table-body').scrollTop");

test('the tablet filter panel has no × and keeps the table behind still', async ({ page }) => {
  await openApp(page, '/jobs');

  const table = page.locator('.ant-table-body');

  await expect(table).toBeVisible();
  await table.evaluate((element) => element.scrollTo(0, 60));
  await expect.poll(() => getTableScroll(page)).toBe(60);

  await page.getByRole('button', { name: 'Filters' }).click();

  const panel = page.getByRole('dialog', { name: 'Filters' });
  const show = panel.getByRole('button', { name: /^Show results/ });

  await expect(show).toBeInViewport({ ratio: 1 });
  await expect(panel.getByRole('button', { name: 'Close' })).toHaveCount(0);

  const panelBox = await panel.boundingBox();

  if (!panelBox) {
    throw new Error('The panel is not shown');
  }

  // On the panel's fields, title and buttons, and on the dimmed list beside it.
  const x = panelBox.x + 100;

  await swipe(page, x, panelBox.y + panelBox.height / 2, -400);
  await swipe(page, x, panelBox.y + 20, -300);
  await swipe(page, x, panelBox.y + panelBox.height - 20, 300);
  await swipe(page, panelBox.x / 2, panelBox.height / 2, -400);
  expect(await getTableScroll(page)).toBe(60);

  await show.click();
  await expect(panel).toBeHidden();
  await expect(page.getByRole('button', { name: 'Filters' })).toBeFocused();
});

test('the company form keeps Save and Discard on a short tablet screen', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 600 });
  await openApp(page, '/settings');

  const name = page.getByRole('textbox', { name: 'Company name' });
  const save = page.getByRole('button', { name: 'Save changes' });

  await name.fill('GreenLeaf Gardens');
  await name.blur();
  await expect(save).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Discard' })).toBeInViewport({ ratio: 1 });
});

test('a touch tablet turned to a desktop width keeps the panel without ×', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await openApp(page, '/jobs');
  await page.getByRole('button', { name: /^Filters/ }).click();

  const panel = page.getByRole('dialog', { name: 'Filters' });

  await expect(panel.getByRole('button', { name: /^Show results/ })).toBeInViewport({ ratio: 1 });
  await expect(panel.getByRole('button', { name: 'Close' })).toHaveCount(0);
});

test('tablet fields have text Safari does not zoom into, dates in full', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await openApp(page, '/invoices?status=paid&paidFrom=2026-11-02&paidTo=2026-11-27');

  const dates = page.getByRole('main').locator('.ant-picker-range input');

  await expect(dates).toHaveCount(2);

  for (const field of await dates.all()) {
    await expect(field).toHaveCSS('font-size', '16px');
    expect(await field.evaluate((input) => input.scrollWidth <= input.clientWidth)).toBe(true);
  }

  await expect(page.getByRole('textbox', { name: 'Search invoices' })).toHaveCSS(
    'font-size',
    '16px',
  );
});
