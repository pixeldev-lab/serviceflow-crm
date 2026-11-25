import { expect, type Page, test } from '@playwright/test';

import { openApp } from './helpers';

const PHOTO_FILE = 'public/images/jobs/planting-after.webp';

const openFirstJob = async (page: Page) => {
  await page.goto('/jobs?status=in_progress');
  await page.locator('.ant-table-row a[href^="/jobs/"]').first().click();
  await expect(page.getByRole('region', { name: 'Before photos' })).toBeVisible();
};

const addPhotos = (page: Page, group: 'Before' | 'After', files: string | string[]) =>
  page
    .getByRole('region', { name: `${group} photos` })
    .locator('input[type=file]')
    .setInputFiles(files);

const getAddedPhotos = (page: Page) => page.locator('.ant-image img[src^="blob:"]');

/** A script as text: this project has no DOM types. */
const COUNT_STORED_PHOTOS_SCRIPT = `new Promise((resolve, reject) => {
  const request = indexedDB.open('serviceflow');
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const count = request.result.transaction('job-photos').objectStore('job-photos').count();
    count.onsuccess = () => {
      request.result.close();
      resolve(count.result);
    };
  };
})`;

const countStoredPhotos = (page: Page) => page.evaluate<number>(COUNT_STORED_PHOTOS_SCRIPT);

// Job photos live in the visitor's browser.
test('added photos stay in this browser until a reset', async ({ page, context }) => {
  const uploads: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') {
      uploads.push(request.url());
    }
  });

  await openApp(page);
  await openFirstJob(page);
  const url = page.url();
  await addPhotos(page, 'After', [PHOTO_FILE, PHOTO_FILE]);
  await expect(page.getByText('2 photos added.')).toBeVisible();
  await expect(getAddedPhotos(page)).toHaveCount(2);
  expect(uploads).toEqual([]);

  await page.reload();
  await expect(getAddedPhotos(page)).toHaveCount(2);
  // The browser can draw the stored copy.
  await expect
    .poll(() =>
      getAddedPhotos(page)
        .first()
        .evaluate((image) => (image as unknown as { naturalWidth: number }).naturalWidth),
    )
    .toBeGreaterThan(0);

  // Another tab shows the same photos and what happens to them.
  const otherTab = await context.newPage();
  await otherTab.setExtraHTTPHeaders({ 'CF-Connecting-IP': test.info().testId });
  await otherTab.goto(url);
  await expect(getAddedPhotos(otherTab)).toHaveCount(2);
  await page
    .getByRole('region', { name: 'After photos' })
    .getByRole('button', { name: /^Delete after photo/ })
    .last()
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete photo' }).click();
  await expect(getAddedPhotos(page)).toHaveCount(1);
  await expect(getAddedPhotos(otherTab)).toHaveCount(1);

  await page.getByRole('button', { name: 'Reset data' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset data' }).click();
  await expect(getAddedPhotos(page)).toHaveCount(0);
  await expect(getAddedPhotos(otherTab)).toHaveCount(0);
  await expect.poll(() => countStoredPhotos(page)).toBe(0);
});

test('two tabs together cannot pass the limit of a group', async ({ page, context }) => {
  await openApp(page);
  await openFirstJob(page);
  const otherTab = await context.newPage();
  await otherTab.setExtraHTTPHeaders({ 'CF-Connecting-IP': test.info().testId });
  await otherTab.goto(page.url());
  await expect(otherTab.getByRole('region', { name: 'Before photos' })).toBeVisible();

  const files = Array.from({ length: 6 }, () => PHOTO_FILE);
  await Promise.all([addPhotos(page, 'Before', files), addPhotos(otherTab, 'Before', files)]);

  const note = 'Up to 6 before photos. Delete one to add another.';
  await expect(page.locator('.ant-card').getByText(note)).toBeVisible();
  await expect(otherTab.locator('.ant-card').getByText(note)).toBeVisible();
  await expect(page.getByText('6 of 6')).toBeVisible();
  await expect(otherTab.getByText('6 of 6')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add after photo' })).toBeVisible();
});

// Beside each other on a desktop, one below the other on a phone (two photos in a row).
for (const [layout, width] of [
  ['beside', 1540],
  ['above', 375],
] as const) {
  test(`an empty group is as tall as one row of photos ${layout} it`, async ({ page }) => {
    await openApp(page);
    await openFirstJob(page);
    await page.setViewportSize({ width, height: 900 });
    await page.reload();

    if (layout === 'beside') {
      // Two photos and the add tile in a row: lower than the tile's own minimum.
      await addPhotos(page, 'Before', PHOTO_FILE);
      await expect(page.getByText('Photo added.')).toBeVisible();
      await expect(getAddedPhotos(page)).toHaveCount(1);
    }

    const before = await page.getByRole('button', { name: 'Add before photo' }).boundingBox();
    const after = await page.getByRole('button', { name: 'Add after photo' }).boundingBox();

    expect(after?.height).toBeCloseTo(before?.height ?? 0, 0);
  });
}
