import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderPage, stubApi } from '@/testing';

import { WelcomeModal } from './welcome-modal';

describe('WelcomeModal', () => {
  it('is a dialog named by its heading for a new workspace', async () => {
    stubApi({
      'GET /api/workspace': () => ({ id: 'ws_1', createdAt: '2026-11-18T10:00:00Z', isNew: true }),
    });
    renderPage(<WelcomeModal />, { path: '/', url: '/' });

    const dialog = await screen.findByRole('dialog', { name: 'Welcome to ServiceFlow' });

    expect(dialog).toContainElement(screen.getByRole('button', { name: 'Explore on my own' }));
  });

  it('names the company from the profile', async () => {
    stubApi({
      'GET /api/workspace': () => ({ id: 'ws_1', createdAt: '2026-11-18T10:00:00Z', isNew: true }),
      'GET /api/company': () => ({ name: 'Evergreen Gardens' }),
    });
    renderPage(<WelcomeModal />, { path: '/', url: '/' });

    expect(await screen.findByText(/A demo CRM for Evergreen Gardens\./)).toBeInTheDocument();
  });
});
