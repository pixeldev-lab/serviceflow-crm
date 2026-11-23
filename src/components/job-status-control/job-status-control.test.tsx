import type { JobStatusType } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import { type ReactElement, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderPage, stubApi } from '@/testing';

import { JobStatusControl } from './job-status-control';

const onScheduleRequest = vi.fn<VoidFunction>();

const renderControl = (control: ReactElement) => {
  stubApi({});

  return renderPage(control, { path: '/', url: '/' });
};

describe('JobStatusControl', () => {
  it('lists the allowed statuses as coloured tags read as "Mark as …"', async () => {
    const { user } = renderControl(
      <JobStatusControl
        jobId="job_1"
        status="new"
        hasCrew={false}
        onScheduleRequest={onScheduleRequest}
      />,
    );

    await user.click(screen.getByRole('button', { name: /^Status: New/ }));
    const menu = await screen.findByRole('menu');

    const scheduled = within(menu).getByRole('menuitem', { name: /Mark as Scheduled/ });
    expect(scheduled).toHaveTextContent('choose a crew');
    expect(within(scheduled).getByText('Scheduled')).toHaveClass('ant-tag');
    expect(within(menu).getByRole('menuitem', { name: 'Mark as Cancelled' })).toBeInTheDocument();
  });

  it('asks for a crew instead of scheduling a job without one', async () => {
    const api = stubApi({});
    const { user } = renderPage(
      <JobStatusControl
        jobId="job_1"
        status="new"
        hasCrew={false}
        onScheduleRequest={onScheduleRequest}
      />,
      { path: '/', url: '/' },
    );

    await user.click(screen.getByRole('button', { name: /^Status: New/ }));
    await user.click(await screen.findByRole('menuitem', { name: /Mark as Scheduled/ }));

    expect(onScheduleRequest).toHaveBeenCalledTimes(1);
    expect(api.find('PATCH', '/api/jobs/job_1/status')).toHaveLength(0);
  });

  it('leaves out the excluded statuses', async () => {
    const { user } = renderControl(
      <JobStatusControl
        jobId="job_1"
        status="scheduled"
        hasCrew
        excludedStatuses={['in_progress']}
        onScheduleRequest={onScheduleRequest}
      />,
    );

    await user.click(screen.getByRole('button', { name: /^Status: Scheduled/ }));
    const menu = await screen.findByRole('menu');

    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Mark as New', 'Mark as Cancelled']);
  });

  it('is a plain tag when every transition is excluded', () => {
    renderControl(
      <JobStatusControl
        jobId="job_1"
        status="cancelled"
        hasCrew
        excludedStatuses={['new']}
        onScheduleRequest={onScheduleRequest}
      />,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });

  // A status change can take the job out of the view (another board column, a filtered list).
  it('reports the change even when the control unmounts before the answer', async () => {
    let answer: VoidFunction = () => undefined;
    const ControlInList = () => {
      const [isShown, setIsShown] = useState(true);

      return (
        <>
          {isShown && (
            <JobStatusControl
              jobId="job_1"
              status="scheduled"
              hasCrew
              onScheduleRequest={onScheduleRequest}
            />
          )}
          <button type="button" onClick={() => setIsShown(false)}>
            Leave the view
          </button>
        </>
      );
    };

    stubApi({
      'PATCH /api/jobs/:id/status': () =>
        new Promise((resolve) => {
          answer = () => resolve({ job: { id: 'job_1' } });
        }),
    });
    const { user } = renderPage(<ControlInList />, { path: '/', url: '/' });

    await user.click(screen.getByRole('button', { name: /^Status: Scheduled/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as In progress' }));
    await user.click(screen.getByRole('button', { name: 'Leave the view' }));
    expect(screen.queryByRole('button', { name: /^Status/ })).not.toBeInTheDocument();
    answer();

    expect(await screen.findByText('Job marked as in progress.')).toBeInTheDocument();
  });

  it('gives the focus to the page heading when the job is finished', async () => {
    const FinishedJob = () => {
      const [status, setStatus] = useState<JobStatusType>('in_progress');

      return (
        <main>
          <h1 tabIndex={-1}>Jobs</h1>
          <JobStatusControl
            jobId="job_1"
            status={status}
            hasCrew
            onScheduleRequest={onScheduleRequest}
            onStatusChange={setStatus}
          />
        </main>
      );
    };

    stubApi({ 'PATCH /api/jobs/:id/status': () => ({ job: { id: 'job_1' } }) });
    const { user } = renderPage(<FinishedJob />, { path: '/', url: '/' });

    await user.click(screen.getByRole('button', { name: /^Status: In progress/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Completed' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Jobs' })).toHaveFocus();
    });
  });

  it('leaves focus on the tag when opened with the mouse, so no item looks hovered', async () => {
    const { user } = renderControl(
      <JobStatusControl
        jobId="job_1"
        status="scheduled"
        hasCrew
        onScheduleRequest={onScheduleRequest}
      />,
    );
    const trigger = screen.getByRole('button', { name: /^Status: Scheduled/ });

    await user.click(trigger);
    await screen.findByRole('menu');

    expect(trigger).toHaveFocus();
  });

  it('moves focus into the menu on the first opening with the keyboard', async () => {
    const { user } = renderControl(
      <JobStatusControl
        jobId="job_1"
        status="scheduled"
        hasCrew
        onScheduleRequest={onScheduleRequest}
      />,
    );

    screen.getByRole('button', { name: /^Status: Scheduled/ }).focus();
    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getByRole('menuitem', { name: 'Mark as In progress' })).toHaveFocus();
    });
  });
});
