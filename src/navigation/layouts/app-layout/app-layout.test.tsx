import { screen, waitFor, within } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { mockCanHover, renderPage, stubApi } from '@/testing';
import { ThemeProvider } from '@/theme';

import { AppLayout } from './app-layout';
import { SIDER_COLLAPSED_STORAGE_KEY } from './constants';

const DESKTOP_SCREENS = { xs: true, sm: true, md: true, lg: true };
const TABLET_SCREENS = { xs: true, sm: true, md: true, lg: false };
const MOBILE_SCREENS = { xs: true, sm: true, md: false, lg: false };

const renderLayout = () =>
  renderPage(
    <ThemeProvider>
      <AppLayout />
    </ThemeProvider>,
    { path: '/', url: '/' },
  );

describe('AppLayout sidebar', () => {
  beforeEach(() => {
    stubApi({
      'GET /api/workspace': () => ({ id: 'ws_1', createdAt: '2026-11-18T10:00:00Z', isNew: false }),
      'GET /api/company': () => ({ name: 'GreenLeaf Landscaping' }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('collapses and expands on desktop and remembers the choice', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const { user, unmount } = renderLayout();

    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));

    const expandButton = screen.getByRole('button', { name: 'Expand sidebar' });
    expect(expandButton).toHaveFocus();
    expect(localStorage.getItem(SIDER_COLLAPSED_STORAGE_KEY)).toBe('true');

    unmount();
    renderLayout();

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
  });

  it('moves from the logo through the sidebar toggle to the first menu link with Tab', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const { user } = renderLayout();

    await user.tab(); // Skip link
    await user.tab();
    expect(screen.getByRole('link', { name: 'ServiceFlow home' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveFocus();
  });

  it('keeps the compact sidebar on a tablet without a toggle', () => {
    localStorage.setItem(SIDER_COLLAPSED_STORAGE_KEY, 'false');
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(TABLET_SCREENS);
    renderLayout();

    expect(screen.queryByRole('button', { name: /sidebar/ })).not.toBeInTheDocument();
    expect(document.querySelector('.ant-layout-sider-collapsed')).toBeInTheDocument();
  });

  it('names the items of the compact sidebar in tooltips when the pointer can hover', async () => {
    mockCanHover(true);
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(TABLET_SCREENS);
    const { user } = renderLayout();

    await user.hover(screen.getByRole('link', { name: 'Jobs' }));

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Jobs');
  });

  it.each([
    ['tablet', TABLET_SCREENS],
    ['desktop width', DESKTOP_SCREENS],
  ])('opens no tooltip for the compact sidebar on a touch screen (%s)', async (_, screens) => {
    localStorage.setItem(SIDER_COLLAPSED_STORAGE_KEY, 'true');
    mockCanHover(false);
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(screens);
    const { user } = renderLayout();

    await user.hover(screen.getByRole('link', { name: 'Jobs' }));
    // Longer than the delay of a tooltip (100 ms).
    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('returns focus to the menu button after tapping the current page in the drawer', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(MOBILE_SCREENS);
    const { user } = renderLayout();
    const menuButton = screen.getByRole('button', { name: 'Open navigation' });

    await user.click(menuButton);
    await user.click(await screen.findByRole('link', { name: 'Dashboard' }));

    await waitFor(() => expect(menuButton).toHaveFocus());
  });
});

describe('AppLayout demo notice', () => {
  beforeEach(() => {
    stubApi({
      'GET /api/workspace': () => ({ id: 'ws_1', createdAt: '2026-11-18T10:00:00Z', isNew: false }),
      'GET /api/company': () => ({ name: 'GreenLeaf Landscaping' }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('sits in the header on desktop, without a second Getting started', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const { user } = renderLayout();
    const header = screen.getByRole('banner');

    expect(within(header).getByText('Demo mode')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Getting started' })).not.toBeInTheDocument();

    await user.click(within(header).getByRole('button', { name: 'Reset data' }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('brings a hidden checklist back on desktop', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const { user } = renderLayout();

    await user.click(screen.getByRole('button', { name: 'Getting started, 0 of 3 done' }));
    await user.click(await screen.findByRole('button', { name: 'Hide checklist' }));
    await user.click(await screen.findByRole('button', { name: 'Getting started' }));

    expect(
      await screen.findByRole('button', { name: 'Getting started, 0 of 3 done' }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('button', { name: 'Getting started' })).not.toBeInTheDocument();
  });

  it('is a strip above the header on a tablet', () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(TABLET_SCREENS);
    renderLayout();

    expect(within(screen.getByRole('banner')).queryByText('Demo mode')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset data' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Getting started' })).toBeVisible();
  });
});
