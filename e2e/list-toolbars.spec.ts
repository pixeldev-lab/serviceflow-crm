import { expect, test } from '@playwright/test';

import { openApp } from './helpers';

const TABLET_WIDTHS = [768, 834, 991];

/** Narrow desktop with the sidebar open, desktop. */
const WIDTHS = [992, 1024, 1180, 1280, 1366, 1440];

/** Room for the icon, the clear button and a few words. */
const MIN_SEARCH_WIDTH = 140;

/** Filters are set, so "Clear filters" is visible. */
const LISTS = [
  '/jobs?status=in_progress,scheduled&search=a',
  '/jobs/board?priority=high&search=a',
  '/invoices?status=overdue,draft&search=a',
  '/clients?type=residential&search=a',
  '/settings/services?category=lawn_care&search=a',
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

test('tablets have the search and the Filters button, with every filter in the panel', async ({
  page,
}) => {
  await openApp(page, '/jobs');

  for (const list of LISTS) {
    await page.goto(list);

    for (const width of TABLET_WIDTHS) {
      await page.setViewportSize({ width, height: 1024 });

      const main = page.getByRole('main');
      const search = main.getByRole('textbox', { name: /^Search/ }).locator('xpath=..');
      const button = main.getByRole('button', { name: /^Filters \(/ });

      await expect(main.getByRole('button', { name: 'Clear filters' })).toHaveCount(0);
      await expect
        .poll(
          async () => {
            const [searchBox, buttonBox] = await Promise.all([
              search.boundingBox(),
              button.boundingBox(),
            ]);

            return searchBox && buttonBox
              ? {
                  isOneLine: Math.abs(searchBox.y - buttonBox.y) <= 1,
                  isSideBySide: buttonBox.x - (searchBox.x + searchBox.width) === 8,
                }
              : 'not shown';
          },
          { message: `${list} at ${width}` },
        )
        .toEqual({ isOneLine: true, isSideBySide: true });
    }
  }
});

test('a long tag keeps its filter in place and shows whole in the list', async ({ page }) => {
  await page.setViewportSize({ width: 992, height: 1024 });
  await openApp(page, '/clients');

  const field = page
    .locator('.ant-select')
    .filter({ has: page.getByLabel('Tag', { exact: true }) });
  const before = await field.boundingBox();

  await field.click();

  const option = page.locator('.ant-select-item-option-content').getByText('Maintenance plan');
  await option.click();
  await expect(page).toHaveURL(/tag=Maintenance/);
  expect(await field.boundingBox()).toEqual(before);

  // Reopened, the chosen option is bold, so it needs the most room.
  await field.click();
  await expect(option).toBeVisible();
  expect(await option.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
});
