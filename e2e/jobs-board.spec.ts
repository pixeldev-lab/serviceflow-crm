import { expect, type Page, test } from '@playwright/test';

import { openApp } from './helpers';

const column = (page: Page, status: string) =>
  page.locator('section', { has: page.getByRole('heading', { level: 2, name: status }) });

const cardOf = (page: Page, status: string, number: string) =>
  column(page, status).getByRole('listitem').filter({ hasText: number });

/** "#1155" of the first card in the column. */
const readFirstNumber = async (page: Page, status: string) => {
  const text = await column(page, status).getByRole('listitem').first().textContent();

  return text?.match(/#\d+/)?.[0] ?? '';
};

/** Drags a card by its title to the middle of a column, like a user with a mouse. */
const dragCard = async (page: Page, number: string, from: string, to: string) => {
  const card = await cardOf(page, from, number).boundingBox();
  const target = await column(page, to).boundingBox();

  if (!card || !target) {
    throw new Error(`Cannot drag ${number} from ${from} to ${to}`);
  }

  await page.mouse.move(card.x + 40, card.y + 45);
  await page.mouse.down();
  await page.mouse.move(card.x + 60, card.y + 50, { steps: 4 });
  await page.mouse.move(target.x + target.width / 2, target.y + 120, { steps: 10 });
  await page.mouse.up();
};

// Flow 6: move jobs through their statuses on the board.
test('cards on the board change their status where it is allowed', async ({ page }) => {
  await openApp(page, '/jobs');
  await page.getByText('Board', { exact: true }).click();
  await expect(page).toHaveURL(/\/jobs\/board$/);
  await expect(column(page, 'New').getByRole('listitem').first()).toBeVisible();
  await expect(column(page, 'Scheduled').getByRole('listitem').first()).toBeVisible();

  const newNumber = await readFirstNumber(page, 'New');
  const scheduledNumber = await readFirstNumber(page, 'Scheduled');

  // Not allowed: the card stays and a message names the allowed columns.
  await dragCard(page, newNumber, 'New', 'Completed');
  await expect(page.locator('.ant-message')).toContainText(
    'New jobs can only move to Scheduled or Cancelled.',
  );
  await expect(cardOf(page, 'New', newNumber)).toBeVisible();

  // Allowed: the status changes at once and is saved.
  const saved = page.waitForResponse((response) => response.url().endsWith('/status'));
  await dragCard(page, scheduledNumber, 'Scheduled', 'In progress');
  // Demo jobs are relative to today: a job of a later day asks before it starts.
  const started = cardOf(page, 'In progress', scheduledNumber);
  const startEarly = page
    .getByRole('dialog', { name: `Start job ${scheduledNumber} early?` })
    .getByRole('button', { name: 'Start job' });
  await expect(started.or(startEarly)).toBeVisible();

  if (await startEarly.isVisible()) {
    await startEarly.click();
  }

  await expect(started).toBeVisible();
  await saved;

  // A new job has no crew: the board asks for one first.
  await dragCard(page, newNumber, 'New', 'Scheduled');
  const dialog = page.getByRole('dialog', { name: `Schedule job ${newNumber}` });
  await dialog.getByRole('combobox', { name: 'Crew' }).click();
  await page.locator('.ant-select-item-option', { hasText: 'Cedar Crew' }).click();
  await dialog.getByRole('button', { name: 'Schedule' }).click();
  const moved = page.locator('.ant-message').getByText(`Job ${newNumber} scheduled for`);
  // Demo jobs are relative to today, so the crew may be busy at that time.
  const scheduleAnyway = page.getByRole('button', { name: 'Schedule anyway' });
  await expect(moved.or(scheduleAnyway)).toBeVisible();

  if (await scheduleAnyway.isVisible()) {
    await scheduleAnyway.click();
  }

  await expect(moved).toBeVisible();
  await expect(cardOf(page, 'New', newNumber)).toHaveCount(0);

  await page.reload();
  await expect(cardOf(page, 'In progress', scheduledNumber)).toBeVisible();

  // Completing is final: the status menu asks first, and the Enter that chose the item does not
  // press the dialog's button.
  const status = cardOf(page, 'In progress', scheduledNumber).getByRole('button', {
    name: /^Status: In progress/,
  });
  const confirm = page.getByRole('dialog', { name: `Complete job ${scheduledNumber}?` });

  await status.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Mark as Completed' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(confirm.getByRole('button', { name: 'Complete job' })).toBeFocused();
  // While the menu is still closing, antd may give Escape to it instead of the dialog.
  await expect(page.getByRole('menuitem', { name: 'Mark as Completed' })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(confirm).toBeHidden();
  await expect(status).toBeFocused();

  // Dropped on Completed it asks the same question.
  await dragCard(page, scheduledNumber, 'In progress', 'Completed');
  await confirm.getByRole('button', { name: 'Complete job' }).click();
  await expect(cardOf(page, 'Completed', scheduledNumber)).toBeVisible();
});
