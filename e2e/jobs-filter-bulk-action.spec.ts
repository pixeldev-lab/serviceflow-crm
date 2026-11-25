import { expect, type Page, test } from '@playwright/test';

import { chooseSelectOption, openApp } from './helpers';

// Body rows have a title link; the header row does not.
const jobRows = (page: Page) =>
  page
    .getByRole('table')
    .getByRole('row')
    .filter({ has: page.getByRole('link') });

const jobRow = (page: Page, number: string) => jobRows(page).filter({ hasText: `${number} ` });

/** Job numbers ("#1180") of the rows on the current page. */
const readJobNumbers = async (page: Page) =>
  (await jobRows(page).allTextContents()).map((text) => text.match(/#\d+/)?.[0]);

// Flow 4: filter jobs, share the URL with filters, apply a bulk action.
test('filtered jobs survive a shared link and take a bulk crew assignment', async ({
  page,
  context,
}) => {
  await openApp(page, '/jobs');
  await chooseSelectOption(page, 'Status', 'New');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/[?&]status=new(&|$)/);
  // A list that is still loading has no rows, so the check below alone would pass too early.
  await expect(jobRows(page).first()).toBeVisible();
  await expect(jobRows(page).getByRole('button', { name: /^Status: (?!New)/ })).toHaveCount(0);

  const numbers = await readJobNumbers(page);

  expect(numbers.length).toBeGreaterThan(2);

  // The same link opened in another tab shows the same filter and rows.
  const sharedPage = await context.newPage();

  await sharedPage.goto(page.url());
  const statusSelect = sharedPage
    .locator('.ant-select')
    .filter({ has: sharedPage.getByRole('combobox', { name: 'Status' }) });

  await expect(statusSelect).toContainText('New');
  await expect.poll(() => readJobNumbers(sharedPage)).toEqual(numbers);
  await sharedPage.close();

  // Assign a crew to the first two jobs: they become Scheduled, so they leave the New list.
  const selected = numbers.slice(0, 2) as string[];
  const bulkActions = page.getByRole('region', { name: 'Bulk actions' });

  await jobRow(page, selected[0]).getByRole('checkbox').check();
  // The bar appears above the table and shifts the rows; wait for it before the next click.
  await expect(bulkActions).toContainText('1 job selected');
  await jobRow(page, selected[1]).getByRole('checkbox').check();
  await expect(bulkActions).toContainText('2 jobs selected');
  await bulkActions.getByRole('button', { name: /Assign crew/ }).click();
  await page.getByRole('menuitem', { name: 'Oak Crew' }).click();

  // Demo jobs are relative to today: the crew may already be booked at their time.
  const updated = page.locator('.ant-message').getByText('2 jobs updated, 2 scheduled.');
  const assignAnyway = page.getByRole('button', { name: 'Assign anyway' });
  await expect(updated.or(assignAnyway)).toBeVisible();

  if (await assignAnyway.isVisible()) {
    await assignAnyway.click();
  }

  await expect(updated).toBeVisible();

  for (const number of selected) {
    await expect(jobRow(page, number)).toHaveCount(0);
  }

  // The change is saved: each job is found by its number with the crew and the new status.
  for (const number of selected) {
    await page.goto(`/jobs?search=${number.slice(1)}`);
    await expect(jobRow(page, number)).toContainText('Oak Crew');
    await expect(
      jobRow(page, number).getByRole('button', { name: /^Status: Scheduled\./ }),
    ).toBeVisible();
  }
});
