import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createTestQueryClient, renderPage } from '@/testing';

import { GettingStartedButton } from '../getting-started-button';
import { GettingStartedCard } from './getting-started-card';

const renderChecklist = (stored?: object) => {
  const queryClient = createTestQueryClient();

  queryClient.setQueryData(['workspace'], {
    id: 'ws_1',
    createdAt: '2026-11-18T10:00:00Z',
    isNew: false,
  });

  if (stored) {
    localStorage.setItem(
      'serviceflow:getting-started',
      JSON.stringify({ workspaceId: 'ws_1', ...stored }),
    );
  }

  return renderPage(
    <>
      <GettingStartedButton isCompact={false} />
      <GettingStartedCard />
    </>,
    { path: '/', url: '/', queryClient },
  );
};

const getToggle = () => screen.getByRole('button', { name: /^Getting started, \d of 3 done$/ });

describe('Getting started checklist', () => {
  it('opens from the header button with the progress and the steps', async () => {
    const { user } = renderChecklist({ completed: ['review-client'], panel: 'collapsed' });

    expect(getToggle()).toHaveAttribute('aria-expanded', 'false');
    expect(getToggle()).toHaveTextContent('1/3');

    await user.click(getToggle());

    const card = screen.getByRole('region', { name: 'Getting started' });

    expect(getToggle()).toHaveAttribute('aria-expanded', 'true');
    expect(card).toHaveTextContent('1 of 3 done');
    expect(card).toHaveTextContent('Review a client (done)');
    expect(screen.getByRole('button', { name: 'Show me: Schedule a job' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Show me: Review a client' }),
    ).not.toBeInTheDocument();
  });

  it('"Show me" opens the step page and folds the card', async () => {
    const { user, router } = renderChecklist({ completed: [], panel: 'open' });

    await user.click(screen.getByRole('button', { name: 'Show me: Get paid for a job' }));

    expect(router.state.location.pathname).toBe('/invoices');
    expect(router.state.location.search).toBe('?status=sent%2Coverdue');
    expect(JSON.parse(localStorage.getItem('serviceflow:getting-started') ?? '{}')).toMatchObject({
      panel: 'collapsed',
    });
  });

  it('Escape minimizes; "Hide checklist" removes the header button too', async () => {
    const { user } = renderChecklist({ completed: [], panel: 'open' });

    await user.click(screen.getByRole('button', { name: 'Minimize getting started' }));
    expect(screen.queryByRole('region', { name: 'Getting started' })).not.toBeInTheDocument();

    await user.click(getToggle());
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Getting started' })).not.toBeInTheDocument();

    await user.click(getToggle());
    await user.click(screen.getByRole('button', { name: 'Hide checklist' }));
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Getting started/ })).not.toBeInTheDocument();
  });

  it('says "You’re all set" when every step is done', () => {
    renderChecklist({
      completed: ['schedule-job', 'collect-payment', 'review-client'],
      panel: 'open',
    });

    expect(screen.getByRole('region', { name: 'You’re all set' })).toHaveTextContent('3 of 3 done');
    expect(screen.getByRole('button', { name: 'Close checklist' })).toBeInTheDocument();
  });
});
