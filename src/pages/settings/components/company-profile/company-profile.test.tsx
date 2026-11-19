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
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  });
});
