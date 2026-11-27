import type { Page } from '@playwright/test';

/** A finger swipe; a negative `distance` moves the finger up (scrolls down). */
export const swipe = async (page: Page, x: number, y: number, distance: number) => {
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
