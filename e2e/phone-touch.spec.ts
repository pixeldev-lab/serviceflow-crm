import { expect, type Locator, type Page, test } from '@playwright/test';

import { openApp } from './helpers';

test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

/** A finger swipe; a negative `distance` moves the finger up (scrolls down). */
const swipe = async (page: Page, x: number, y: number, distance: number) => {
  const session = await page.context().newCDPSession(page);

  await session.send('Input.synthesizeScrollGesture', {
    x: Math.round(x),
    y: Math.round(y),
    yDistance: distance,
    gestureSourceType: 'touch',
    speed: 800,
  });
  await session.detach();
};

// e2e code has no DOM globals (`window`), so this expression is a string.
const getPageScroll = (page: Page) => page.evaluate<number>('window.scrollY');

/** Colours a hover would change. */
const readLook = (control: Locator) =>
  control.evaluate((element) => {
    const style = element.ownerDocument.defaultView?.getComputedStyle(element);

    return style ? [style.color, style.backgroundColor, style.borderColor].join(' ') : '';
  });

test('the phone filter sheet keeps its buttons on screen and the list behind still', async ({
  page,
}) => {
  await openApp(page, '/jobs');
  await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
  await page.evaluate('window.scrollTo(0, 200)');
  await expect.poll(() => getPageScroll(page)).toBe(200);

  await page.getByRole('button', { name: 'Filters' }).click();

  const sheet = page.getByRole('dialog', { name: 'Filters' });
  const show = sheet.getByRole('button', { name: /^Show results/ });

  await expect(show).toBeInViewport({ ratio: 1 });
  // "Show results" closes the sheet; there is no × beside it.
  await expect(sheet.getByRole('button', { name: 'Close' })).toHaveCount(0);

  // The filters are taller than the sheet on this screen, so they scroll inside it.
  const body = sheet.locator('.ant-drawer-body');
  const bodyBox = await body.boundingBox();
  const sheetBox = await sheet.boundingBox();

  if (!bodyBox || !sheetBox) {
    throw new Error('The sheet is not shown');
  }

  await swipe(page, 160, bodyBox.y + bodyBox.height / 2, -300);
  await expect.poll(() => body.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

  // Past the end of the filters, on the title and on the buttons the page stays where it was.
  await swipe(page, 160, bodyBox.y + bodyBox.height / 2, -600);
  await swipe(page, 160, sheetBox.y + 16, -200);
  await swipe(page, 160, sheetBox.y + sheetBox.height - 16, -200);
  await swipe(page, 160, bodyBox.y + bodyBox.height / 2, 1200);
  expect(await getPageScroll(page)).toBe(200);

  await show.click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole('button', { name: 'Filters' })).toBeFocused();
  expect(await getPageScroll(page)).toBe(200);
});

test('the company form keeps Save and Discard on screen while there are changes', async ({
  page,
}) => {
  await openApp(page, '/settings');

  const name = page.getByRole('textbox', { name: 'Company name' });
  const save = page.getByRole('button', { name: 'Save changes' });
  const discard = page.getByRole('button', { name: 'Discard' });

  await name.fill('GreenLeaf Gardens');
  await name.blur();
  await expect(save).toBeInViewport({ ratio: 1 });
  await expect(discard).toBeInViewport({ ratio: 1 });

  await discard.click();
  await expect(save).toHaveCount(0);
  await expect(name).toHaveValue('GreenLeaf Landscaping');
});

test('a tap leaves no hover look on touch screens', async ({ page }) => {
  await openApp(page, '/jobs');

  const exportButton = page.getByRole('button', { name: 'Export CSV' });
  const chip = page.getByRole('main').locator('.ant-tag-checkable').nth(1);

  await expect(exportButton).toBeVisible();

  for (const control of [exportButton, chip]) {
    const look = await readLook(control);

    expect(look).not.toBe('');

    await control.hover();
    // Longer than the colour transitions of antd.
    await page.waitForTimeout(400);
    expect(await readLook(control)).toBe(look);
  }
});
