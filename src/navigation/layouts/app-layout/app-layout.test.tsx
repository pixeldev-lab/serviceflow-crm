import { screen, waitFor } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderPage, stubApi } from '@/testing';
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

  it('returns focus to the menu button after tapping the current page in the drawer', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(MOBILE_SCREENS);
    const { user } = renderLayout();
    const menuButton = screen.getByRole('button', { name: 'Open navigation' });

    await user.click(menuButton);
    await user.click(await screen.findByRole('link', { name: 'Dashboard' }));

    await waitFor(() => expect(menuButton).toHaveFocus());
  });
});
