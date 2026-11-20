import type { ClientDetailsInterface } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { createClientDetails, createClientProperty, renderPage, stubApi } from '@/testing';

import { ClientFormPage } from './client-form';

const FIELD_ERROR = '.ant-form-item-explain-error';

/** Aaron Brennan with a home that has jobs and a cabin that has none. */
const clientDetails: ClientDetailsInterface = createClientDetails({
  properties: [
    createClientProperty({ jobsCount: 3 }),
    createClientProperty({
      id: 'prp_011_2',
      label: 'Cabin',
      street: '8 Lake Road',
      city: 'Marble Falls',
      zip: '78654',
      areaSqft: 2000,
    }),
  ],
});

let api = stubApi({});

const renderClientForm = (path: string, url: string) =>
  renderPage(<ClientFormPage />, {
    path,
    url,
    routes: { '/clients': <h1>Clients</h1>, '/clients/:id': <h1>Client details</h1> },
  });

const fillField = async (user: UserEvent, label: string, value: string, index = 0) => {
  const input = screen.getAllByRole('textbox', { name: label })[index];

  if (!input) {
    throw new Error(`No field "${label}" #${index + 1}`);
  }

  await user.clear(input);
  await user.type(input, value);
};

beforeEach(() => {
  api = stubApi({
    'GET /api/clients/tags': () => ['VIP', 'Maintenance plan'],
    'GET /api/clients/:id': () => clientDetails,
    'PUT /api/clients/:id': () => clientDetails,
    'POST /api/clients': () =>
      createClientDetails({ client: { ...clientDetails.client, id: 'cli_new' } }),
  });
});

describe('ClientFormPage', () => {
  it('keeps properties with jobs and sends the remaining ones with their ids', async () => {
    const { user, router } = renderClientForm('/clients/:id/edit', '/clients/cli_011/edit');

    expect(await screen.findByDisplayValue('Cabin')).toBeInTheDocument();
    const removeFirst = screen.getByRole('button', { name: 'Remove property 1' });
    expect(removeFirst).toBeDisabled();
    // The reason is visible text, not a tooltip a touch screen cannot open.
    expect(removeFirst).toHaveAccessibleDescription('Has 3 jobs, so it cannot be removed');

    await user.click(screen.getByRole('button', { name: 'Remove property 2' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('heading', { name: 'Client details' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/clients/cli_011');
    expect(api.find('PUT', '/api/clients/cli_011')[0]?.body).toMatchObject({
      type: 'residential',
      name: 'Aaron Brennan',
      properties: [{ id: 'prp_011_1', label: 'Home', areaSqft: 4500 }],
    });
  });

  it('asks for a contact person of a commercial client and normalizes the address', async () => {
    const { user } = renderClientForm('/clients/new', '/clients/new');

    await user.click(screen.getByText('Commercial'));
    await fillField(user, 'Company name', 'Riverside Office Park');
    await fillField(user, 'Email', 'facilities@riverside.com');
    await fillField(user, 'Phone', '(512) 555-0190');
    await fillField(user, 'Label', 'Campus');
    await fillField(user, 'Street address', '500 River Pkwy');
    await fillField(user, 'City', 'Austin');
    await fillField(user, 'State', 'tx');
    await fillField(user, 'ZIP', '78702');
    await fillField(user, 'Area', '120,000');
    await user.click(screen.getByRole('button', { name: 'Create client' }));

    expect(
      await screen.findByText('Enter the contact person for a commercial client', {
        selector: FIELD_ERROR,
      }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('textbox', { name: 'Contact person' })).toHaveFocus();
    });
    expect(api.find('POST', '/api/clients')).toHaveLength(0);

    await fillField(user, 'Contact person', 'Karen Whitfield');
    await user.click(screen.getByRole('button', { name: 'Create client' }));

    await waitFor(() => {
      expect(api.find('POST', '/api/clients')).toHaveLength(1);
    });
    expect(api.find('POST', '/api/clients')[0]?.body).toMatchObject({
      type: 'commercial',
      contactName: 'Karen Whitfield',
      properties: [{ label: 'Campus', state: 'TX', zip: '78702', areaSqft: 120_000 }],
    });
  });

  it('asks before leaving with unsaved changes', async () => {
    const { user, router } = renderClientForm('/clients/new', '/clients/new');

    await fillField(user, 'Full name', 'Emily Henderson');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(await screen.findByRole('dialog')).toHaveTextContent('Discard unsaved changes?');
    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(router.state.location.pathname).toBe('/clients/new');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    // The first dialog stays in the DOM while it closes (no animations in jsdom).
    const dialogs = await screen.findAllByRole('dialog');

    await user.click(
      within(dialogs.at(-1) ?? document.body).getByRole('button', { name: 'Discard changes' }),
    );

    expect(await screen.findByRole('heading', { name: 'Clients' })).toBeInTheDocument();
  });
});
