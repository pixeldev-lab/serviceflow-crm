import { expect, test } from '@playwright/test';

import { openApp } from './helpers';

/** iPhone Safari zooms the page into a focused field with smaller text. */
const FIELD_FONT_SIZE = '16px';
const FIELD_HEIGHT = 36;

test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

test('phone fields have text that iPhone does not zoom into', async ({ page }) => {
  await openApp(page, '/jobs/new');

  const form = page.locator('form');

  await expect(form.getByLabel('Start time')).toBeVisible();

  const fields = await form
    .locator('input[type="text"], input:not([type]), input[type="search"], textarea')
    .all();

  // Client, property, title, service, quantity, date, time, duration, crew, notes.
  expect(fields.length).toBeGreaterThanOrEqual(10);

  for (const field of fields) {
    await expect(field).toHaveCSS('font-size', FIELD_FONT_SIZE);
  }

  // The bigger text does not make the fields taller than the buttons beside them.
  const quantity = await form.getByRole('textbox', { name: 'Quantity 1' }).boundingBox();

  expect(quantity?.height).toBe(FIELD_HEIGHT);

  // A big iPhone in landscape gets the tablet layout.
  await page.setViewportSize({ width: 814, height: 350 });
  await page.goto('/jobs');

  const search = page.getByRole('textbox', { name: 'Search jobs' });

  await expect(search).toBeVisible();
  await expect(search).toHaveCSS('font-size', FIELD_FONT_SIZE);
});
