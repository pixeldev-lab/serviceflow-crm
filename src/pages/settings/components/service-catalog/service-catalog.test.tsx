import { screen, within } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderPage, stubApi } from '@/testing';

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

    const toolbar = screen.getByPlaceholderText('Search services').closest('div');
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
