import { expect, type Page } from '@playwright/test';

/**
 * Opens the app in a fresh workspace (every test has its own browser context, so its own
 * cookie and demo data) and closes the welcome modal shown on the first visit.
 */
export const openApp = async (page: Page, path = '/') => {
  await page.goto(path);

  const welcome = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: 'Welcome to ServiceFlow' }) });

  await welcome.getByRole('button', { name: 'Start exploring' }).click();
  await expect(welcome).toBeHidden();
};
