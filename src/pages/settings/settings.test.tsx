import { screen, waitFor, within } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderPage, SERVICES, stubApi } from '@/testing';

import { SettingsPage } from './settings';

const renderSettings = (url: string) =>
  renderPage(<SettingsPage />, { path: '/settings/:section?', url });

const getHeader = () => within(screen.getByRole('banner'));

describe('SettingsPage "Add service"', () => {
  beforeEach(() => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue({ xs: true, sm: true, md: true, lg: true });
    stubApi({
      'GET /api/services': () => SERVICES,
      'GET /api/company': () => new Promise(() => {}),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('is in the page header of the catalog, opens the dialog and takes the focus back', async () => {
    const { user } = renderSettings('/settings/services');
    const addButton = getHeader().getByRole('button', { name: /Add service/ });

    await user.click(addButton);
    expect(await screen.findByRole('dialog')).toHaveTextContent('Add service');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(addButton).toHaveFocus();
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is not on the other tabs', async () => {
    const { user } = renderSettings('/settings/services');

    await user.click(screen.getByRole('tab', { name: 'Company' }));

    expect(screen.queryByRole('button', { name: /Add service/ })).not.toBeInTheDocument();
  });

  it('does not open the dialog again after leaving with it open', async () => {
    const { user, router } = renderSettings('/settings/services');

    await user.click(getHeader().getByRole('button', { name: /Add service/ }));
    await screen.findByRole('dialog');

    await router.navigate('/settings');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    await router.navigate('/settings/services');
    expect(await getHeader().findByRole('button', { name: /Add service/ })).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is above the list on phones, so that opening the tab does not move the tabs', () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue({ xs: true, sm: true, md: false });
    renderSettings('/settings/services');

    expect(getHeader().queryByRole('button', { name: /Add service/ })).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('tabpanel')).getByRole('button', { name: /Add service/ }),
    ).toBeVisible();
  });
});
