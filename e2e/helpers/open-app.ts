import { type Page, test } from '@playwright/test';

/**
 * Opens the app in a fresh workspace: every test has its own browser context, so its own cookie
 * and demo data. Every test is its own visitor too, or the tests together would reach the hourly
 * limit of new workspaces per address.
 */
export const openApp = async (page: Page, path = '/') => {
  await page.setExtraHTTPHeaders({ 'CF-Connecting-IP': test.info().testId });
  await page.goto(path);
};
