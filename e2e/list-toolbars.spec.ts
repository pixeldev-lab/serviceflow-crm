import { expect, test } from '@playwright/test';

import { openApp } from './helpers';

/** Tablet, narrow desktop with the sidebar open, desktop. */
const WIDTHS = [768, 834, 992, 1024, 1180, 1280, 1366, 1440];

/** Room for the icon, the clear button and a few words. */
const MIN_SEARCH_WIDTH = 140;

/** Filters are set, so "Clear filters" is visible. */
const LISTS = [
  '/jobs?status=in_progress,scheduled&search=a',
  '/jobs/board?priority=high&search=a',
  '/invoices?status=overdue,draft&search=a',
  '/clients?type=residential&search=a',
];

test('list filters stay on one line at every width', async ({ page }) => {
  await openApp(page, '/jobs');

  for (const list of LISTS) {
    await page.goto(list);

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });

      const search = page.getByRole('textbox', { name: /^Search/ });
      const clear = page.getByRole('main').getByRole('button', { name: 'Clear filters' }).first();
      const toolbar = page.getByRole('main').locator('div').filter({ has: search }).last();

      // The search gives way first, so a line that is too long shows in it or past the toolbar.
      await expect
        .poll(
          async () => {
            const [toolbarBox, searchBox, clearBox] = await Promise.all([
              toolbar.boundingBox(),
              search.locator('xpath=..').boundingBox(),
              clear.boundingBox(),
            ]);

            if (!toolbarBox || !searchBox || !clearBox) {
              return 'not shown';
            }

            return {
              height: toolbarBox.height,
              isSearchReadable: searchBox.width >= MIN_SEARCH_WIDTH,
              isInside: clearBox.x + clearBox.width <= toolbarBox.x + toolbarBox.width + 1,
            };
          },
          { message: `${list} at ${width}` },
        )
        .toEqual({ height: 36, isSearchReadable: true, isInside: true });
    }
  }
});
