import { screen, waitFor } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MOWING_SERVICE, renderPage, SERVICES, stubApi } from '@/testing';

import { ServiceCatalog } from './service-catalog';

const renderCatalog = () =>
  renderPage(<ServiceCatalog isAdding={false} onAddingChange={vi.fn()} />, {
    path: '/settings/services',
    url: '/settings/services',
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
});
