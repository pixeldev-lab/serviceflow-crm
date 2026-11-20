import { expect, test } from '@playwright/test';

import { chooseSelectOption, openApp } from './helpers';

// Flow 1: create a job → assign a crew → see it on the schedule.
test('a new job with a crew appears on the schedule', async ({ page }) => {
  await openApp(page, '/jobs');
  await page.getByRole('button', { name: /New job/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'New job' })).toBeVisible();

  await chooseSelectOption(page, 'Client', 'Aaron Brennan', { search: 'Aaron' });
  // The client has one property, so it is picked automatically.
  await expect(page.getByRole('combobox', { name: 'Property' })).toBeEnabled();
  await chooseSelectOption(page, 'Service 1', 'Lawn Mowing & Edging', { search: 'Mowing' });
  await chooseSelectOption(page, 'Crew (optional)', 'Oak Crew');
  await page.getByRole('button', { name: 'Create job' }).click();

  const heading = page.getByRole('heading', { level: 1 });
  const saved = heading.filter({ hasText: 'Lawn Mowing & Edging' });
  // The demo data is relative to today, so Oak Crew may already have a job at 08:00.
  const scheduleAnyway = page.getByRole('button', { name: 'Schedule anyway' });

  await expect(saved.or(scheduleAnyway)).toBeVisible();

  if (await scheduleAnyway.isVisible()) {
    await scheduleAnyway.click();
  }

  await expect(heading).toContainText('Lawn Mowing & Edging');
  // A job with a crew is scheduled right away.
  await expect(heading.getByRole('button', { name: /^Status: Scheduled/ })).toBeVisible();

  const jobNumber = (await heading.textContent())?.match(/#(\d+)/)?.[1];

  expect(jobNumber).toBeDefined();

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Schedule' })
    .click();

  // The form defaults to today, so the job is in the current week, in today's column.
  const todayHeader = page.getByRole('columnheader', { name: /, today$/ });
  const todayLabel = (await todayHeader.getAttribute('aria-label'))?.replace(', today', '');
  const cell = page.getByRole('cell', { name: new RegExp(`Add job: Oak Crew, ${todayLabel}$`) });

  await expect(cell.getByRole('button', { name: `Actions for job #${jobNumber}` })).toBeVisible();
  await expect(
    cell.getByRole('link', { name: /Aaron Brennan Lawn Mowing & Edging Scheduled/ }),
  ).toBeVisible();
});
