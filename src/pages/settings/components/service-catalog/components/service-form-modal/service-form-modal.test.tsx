import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  apiErrorResponse,
  chooseSelectOption,
  MOWING_SERVICE,
  renderPage,
  stubApi,
} from '@/testing';

import { ServiceFormModal } from './service-form-modal';

const FIELD_ERROR = '.ant-form-item-explain-error';

let api = stubApi({});

const renderModal = (service: typeof MOWING_SERVICE | null) => {
  const onClose = vi.fn();
  const view = renderPage(<ServiceFormModal service={service} onClose={onClose} />, {
    path: '/settings/services',
    url: '/settings/services',
  });

  return { ...view, onClose };
};

const fillField = async (user: UserEvent, label: string, value: string) => {
  const input = screen.getByRole('textbox', { name: label });

  await user.clear(input);
  await user.type(input, value);
};

const fillNewService = async (user: UserEvent) => {
  await fillField(user, 'Name', 'Aeration');
  await chooseSelectOption(user, 'Category', 'Lawn care');
  await fillField(user, 'Price', '1,250.50');
  await fillField(user, 'Per unit', 'acre');
};

beforeEach(() => {
  api = stubApi({
    'POST /api/services': ({ body }) => ({ ...MOWING_SERVICE, ...(body as object), id: 'svc_new' }),
  });
});

describe('ServiceFormModal', () => {
  it('sends the price in cents and closes after saving', async () => {
    const { user, onClose } = renderModal(null);

    await fillNewService(user);
    await user.click(screen.getByRole('button', { name: 'Add service' }));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce();
    });
    expect(api.find('POST', '/api/services')[0]?.body).toEqual({
      name: 'Aeration',
      category: 'lawn_care',
      description: '',
      unit: 'acre',
      unitPriceCents: 125_050,
      durationMinutes: 60,
      isActive: true,
    });
    expect(await screen.findByText('Service added.')).toBeInTheDocument();
  });

  it('explains a price that is not an amount while typing', async () => {
    const { user } = renderModal(null);

    await fillField(user, 'Price', '65 dollars');

    expect(
      await screen.findByText('Use an amount, e.g. 65.00', { selector: FIELD_ERROR }),
    ).toBeInTheDocument();
  });

  it('shows server field errors on the matching fields and stays open', async () => {
    api = stubApi({
      'POST /api/services': () =>
        apiErrorResponse(422, 'VALIDATION_ERROR', 'Some fields are invalid.', [
          { path: 'name', message: 'A service with this name already exists' },
          { path: 'unitPriceCents', message: 'Price must be at most $100,000' },
        ]),
    });
    const { user, onClose } = renderModal(null);

    await fillNewService(user);
    await user.click(screen.getByRole('button', { name: 'Add service' }));

    expect(
      await screen.findByText('A service with this name already exists', { selector: FIELD_ERROR }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Price must be at most $100,000', { selector: FIELD_ERROR }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('can be saved only while a value differs from the saved service', async () => {
    const { user } = renderModal(MOWING_SERVICE);
    const save = screen.getByRole('button', { name: 'Save changes' });

    expect(save).toBeDisabled();

    await fillField(user, 'Price', '70');
    await waitFor(() => {
      expect(save).toBeEnabled();
    });

    // The same price typed another way.
    await fillField(user, 'Price', '65');
    await waitFor(() => {
      expect(save).toBeDisabled();
    });

    await user.click(screen.getByRole('switch'));
    await waitFor(() => {
      expect(save).toBeEnabled();
    });
  });

  it('lets a new service be added right away, so empty fields show their errors', () => {
    renderModal(null);

    expect(screen.getByRole('button', { name: 'Add service' })).toBeEnabled();
  });

  it('closes at once without changes and asks before discarding edits', async () => {
    const { user, onClose } = renderModal(MOWING_SERVICE);

    expect(screen.getByRole('textbox', { name: 'Price' })).toHaveValue('65.00');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();

    await fillField(user, 'Price', '70');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    const confirm = (await screen.findAllByRole('dialog')).at(-1) ?? document.body;

    expect(confirm).toHaveTextContent('Discard changes?');
    await user.click(within(confirm).getByRole('button', { name: 'Discard' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
