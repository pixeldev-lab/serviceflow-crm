import type { CompanyProfileInterface } from '@shared/types';
import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderPage, stubApi } from '@/testing';

import { CompanyProfile } from './company-profile';

const COMPANY: CompanyProfileInterface = {
  name: 'GreenLeaf Landscaping',
  email: 'office@greenleaf.example',
  phone: '(512) 555-0142',
  website: 'greenleaf.example',
  address: '2140 Brushy Creek Rd, Round Rock, TX 78664',
  taxRateBps: 825,
  paymentTermsDays: 14,
};

describe('CompanyProfile', () => {
  it('shows fresh server data after a refetch, e.g. after a demo data reset', async () => {
    let company = { ...COMPANY, name: 'Bluebonnet Lawn Care' };

    stubApi({ 'GET /api/company': () => company });

    const { queryClient } = renderPage(<CompanyProfile />, { path: '/settings', url: '/settings' });
    const name = await screen.findByRole('textbox', { name: 'Company name' });

    expect(name).toHaveValue('Bluebonnet Lawn Care');

    company = COMPANY;
    await act(() => queryClient.invalidateQueries({ queryKey: ['company'] }));

    await waitFor(() => {
      expect(name).toHaveValue('GreenLeaf Landscaping');
    });
    expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument();
  });

  it('shows the buttons only while a value differs from the saved one', async () => {
    stubApi({ 'GET /api/company': () => COMPANY });

    const { user } = renderPage(<CompanyProfile />, { path: '/settings', url: '/settings' });
    const name = await screen.findByRole('textbox', { name: 'Company name' });

    expect(screen.queryByRole('button', { name: 'Discard' })).not.toBeInTheDocument();

    await user.type(name, 's');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();

    // Typed back by hand.
    await user.type(name, '{Backspace}');
    expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument();

    await user.type(name, 's');
    await user.click(screen.getByRole('button', { name: 'Discard' }));

    // Discarding mounts the fields again.
    expect(screen.getByRole('textbox', { name: 'Company name' })).toHaveValue(COMPANY.name);
    expect(screen.queryByRole('button', { name: 'Discard' })).not.toBeInTheDocument();
  });

  it('hides the buttons after saving', async () => {
    const saved = { ...COMPANY, name: 'Bluebonnet Lawn Care' };

    stubApi({ 'GET /api/company': () => COMPANY, 'PUT /api/company': () => saved });

    const { user } = renderPage(<CompanyProfile />, { path: '/settings', url: '/settings' });
    const name = await screen.findByRole('textbox', { name: 'Company name' });

    await user.clear(name);
    await user.type(name, saved.name);
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Company profile saved.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument();
    expect(name).toHaveValue(saved.name);
  });
});
