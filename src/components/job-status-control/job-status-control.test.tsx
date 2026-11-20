import { screen, within } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';

import { renderPage, stubApi } from '@/testing';

import { JobStatusControl } from './job-status-control';

const renderControl = (control: ReactElement) => {
  stubApi({});

  return renderPage(control, { path: '/', url: '/' });
};

describe('JobStatusControl', () => {
  it('lists the allowed statuses as coloured tags read as "Mark as …"', async () => {
    const { user } = renderControl(<JobStatusControl jobId="job_1" status="new" hasCrew={false} />);

    await user.click(screen.getByRole('button', { name: /^Status: New/ }));
    const menu = await screen.findByRole('menu');

    const scheduled = within(menu).getByRole('menuitem', { name: /Mark as Scheduled/ });
    expect(scheduled).toHaveAttribute('aria-disabled', 'true');
    expect(scheduled).toHaveTextContent('assign a crew first');
    expect(within(scheduled).getByText('Scheduled')).toHaveClass('ant-tag');
    expect(within(menu).getByRole('menuitem', { name: 'Mark as Cancelled' })).toBeInTheDocument();
  });

  it('opens from a custom trigger with a title and without the excluded statuses', async () => {
    const { user } = renderControl(
      <JobStatusControl
        jobId="job_1"
        status="scheduled"
        hasCrew
        excludedStatuses={['in_progress']}
        trigger={<button type="button">More</button>}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'More' }));
    const menu = await screen.findByRole('menu');

    expect(within(menu).getByText('Change status')).toBeInTheDocument();
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Mark as New', 'Mark as Cancelled']);
  });

  it('renders nothing with a custom trigger when no status is left', () => {
    renderControl(
      <JobStatusControl
        jobId="job_1"
        status="cancelled"
        hasCrew
        excludedStatuses={['new']}
        trigger={<button type="button">More</button>}
      />,
    );

    expect(screen.queryByRole('button', { name: 'More' })).not.toBeInTheDocument();
  });
});
