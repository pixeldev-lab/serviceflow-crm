import { act, screen, waitFor } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createTestQueryClient, MOWING_SERVICE, renderPage, SERVICES, stubApi } from '@/testing';

import { ServiceCatalog } from './service-catalog';

const renderCatalog = (queryClient = createTestQueryClient()) =>
  renderPage(<ServiceCatalog isAdding={false} onAddingChange={vi.fn()} />, {
    path: '/settings/services',
    url: '/settings/services',
    queryClient,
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

  it('closes the edited service when the data is reset', async () => {
    const queryClient = createTestQueryClient();
    const workspace = { id: 'ws_1', createdAt: '2026-11-25T10:00:00Z', isNew: false };
    queryClient.setQueryData(['workspace'], workspace);
    const { user } = renderCatalog(queryClient);

    await user.click(await screen.findByRole('button', { name: MOWING_SERVICE.name }));
    await user.type(await screen.findByRole('textbox', { name: 'Name' }), ' changed');
    act(() => {
      queryClient.setQueryData(['workspace'], { ...workspace, createdAt: '2026-11-25T11:00:00Z' });
    });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: MOWING_SERVICE.name }));
    expect(await screen.findByRole('textbox', { name: 'Name' })).toHaveValue(MOWING_SERVICE.name);
  });
});
