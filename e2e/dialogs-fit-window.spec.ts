import { expect, test } from '@playwright/test';

import { openApp } from './helpers';

const WINDOWS = [
  { width: 1280, height: 600 },
  { width: 375, height: 667 },
];

for (const viewport of WINDOWS) {
  test(`a tall dialog scrolls inside a ${viewport.width}×${viewport.height} window`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openApp(page, '/settings/services');
    await page.getByRole('button', { name: 'Lawn Mowing & Edging', exact: true }).click();

    const dialog = page.getByRole('dialog', { name: 'Edit service' });
    const title = dialog.getByText('Edit service', { exact: true });
    const save = dialog.getByRole('button', { name: 'Save changes' });
    const lastField = dialog.getByRole('switch', { name: 'Offered in new jobs' });

    // The title and the buttons are on screen before and after scrolling.
    await expect(title).toBeInViewport({ ratio: 1 });
    await expect(save).toBeInViewport({ ratio: 1 });
    await expect(lastField).not.toBeInViewport();

    await lastField.scrollIntoViewIfNeeded();

    await expect(lastField).toBeInViewport({ ratio: 1 });
    await expect(title).toBeInViewport({ ratio: 1 });
    await expect(save).toBeInViewport({ ratio: 1 });

    // The whole dialog, not only its parts, is inside the window.
    const box = await dialog.boundingBox();

    expect(box?.y).toBeGreaterThan(0);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThan(viewport.height);
  });
}
