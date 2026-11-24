import { screen, waitFor, within } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MOWING_SERVICE, renderPage, SERVICES, stubApi } from '@/testing';

import { ServiceCatalog } from './service-catalog';

const renderCatalog = () =>
  renderPage(<ServiceCatalog />, { path: '/settings/services', url: '/settings/services' });

describe('ServiceCatalog add button', () => {
  beforeEach(() => {
    stubApi({ 'GET /api/services': () => [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('is in the toolbar from 768 px and opens the form', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue({ xs: true, sm: true, md: true, lg: true });
    const { user } = renderCatalog();

    expect(screen.queryByText('Service catalog')).not.toBeInTheDocument();

    const toolbar = screen.getByRole('textbox', { name: 'Search services' }).closest('div');
    await user.click(within(toolbar as HTMLElement).getByRole('button', { name: /Add service/ }));

    expect(await screen.findByRole('dialog')).toHaveTextContent('Add service');
  });

  it('stays in the card title row on phones', () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue({ xs: true, sm: true, md: false });
    renderCatalog();

    expect(screen.getByText('Service catalog')).toBeVisible();
    expect(screen.getByRole('button', { name: /^(plus )?Add$/ })).toBeVisible();
  });
});

describe('ServiceCatalog dialog', () => {
  beforeEach(() => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue({ xs: true, sm: true, md: true, lg: true });
    stubApi({
      'GET /api/services': () => SERVICES,
      'PUT /api/services/:id': () => MOWING_SERVICE,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('returns the focus to the service after closing and after saving', async () => {
    const { user } = renderCatalog();
    const nameButton = await screen.findByRole('button', { name: MOWING_SERVICE.name });

    await user.click(nameButton);
    await user.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(nameButton).toHaveFocus();
    });

    await user.click(nameButton);
    await user.click(await screen.findByRole('switch'));
    const save = screen.getByRole('button', { name: 'Save changes' });

    await waitFor(() => {
      expect(save).toBeEnabled();
    });
    await user.click(save);
    expect(await screen.findByText('Service updated.')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: MOWING_SERVICE.name })).toHaveFocus();
    });
  });

  it('returns the focus to the add button after a new service is not added', async () => {
    const { user } = renderCatalog();
    const addButton = await screen.findByRole('button', { name: /Add service/ });

    await user.click(addButton);
    await user.click(await screen.findByRole('button', { name: 'Cancel' }));

    await waitFor(() => {
      expect(addButton).toHaveFocus();
    });
  });
});
