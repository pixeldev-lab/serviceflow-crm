import type { JobStatusType } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import { type ReactElement, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderPage, stubApi } from '@/testing';

import { JobStatusControl } from './job-status-control';

const PAST_DATE = '2020-01-06';
const FUTURE_DATE = '2999-12-31';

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
        jobNumber={1181}
        status="new"
        hasCrew={false}
        scheduledDate={PAST_DATE}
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
        jobNumber={1181}
        status="new"
        hasCrew={false}
        scheduledDate={PAST_DATE}
        onScheduleRequest={onScheduleRequest}
      />,
      { path: '/', url: '/' },
    );

    await user.click(screen.getByRole('button', { name: /^Status: New/ }));
    await user.click(await screen.findByRole('menuitem', { name: /Mark as Scheduled/ }));

    expect(onScheduleRequest).toHaveBeenCalledTimes(1);
    expect(api.find('PATCH', '/api/jobs/job_1/status')).toHaveLength(0);
  });

  it('is a plain tag when the status is final', () => {
    renderControl(
      <JobStatusControl
        jobId="job_1"
        jobNumber={1181}
        status="completed"
        hasCrew
        scheduledDate={PAST_DATE}
        onScheduleRequest={onScheduleRequest}
      />,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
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
              jobNumber={1181}
              status="scheduled"
              hasCrew
              scheduledDate={PAST_DATE}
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

  // Completed only as the result: in jsdom its dialog never closes and keeps the focus.
  it('gives the focus to the page heading when the tag is no longer a button', async () => {
    const FinishedJob = () => {
      const [status, setStatus] = useState<JobStatusType>('scheduled');

      return (
        <main>
          <h1 tabIndex={-1}>Jobs</h1>
          <JobStatusControl
            jobId="job_1"
            jobNumber={1181}
            status={status}
            hasCrew
            scheduledDate={PAST_DATE}
            onScheduleRequest={onScheduleRequest}
            onStatusChange={() => setStatus('completed')}
          />
        </main>
      );
    };

    stubApi({ 'PATCH /api/jobs/:id/status': () => ({ job: { id: 'job_1' } }) });
    const { user } = renderPage(<FinishedJob />, { path: '/', url: '/' });

    await user.click(screen.getByRole('button', { name: /^Status: Scheduled/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Cancelled' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Jobs' })).toHaveFocus();
    });
  });

  it('asks before completing and sends nothing when declined', async () => {
    const onStatusChange = vi.fn();
    const api = stubApi({ 'PATCH /api/jobs/:id/status': () => ({ job: { id: 'job_1' } }) });
    const { user } = renderPage(
      <JobStatusControl
        jobId="job_1"
        jobNumber={1181}
        status="in_progress"
        hasCrew
        scheduledDate={PAST_DATE}
        onScheduleRequest={onScheduleRequest}
        onStatusChange={onStatusChange}
      />,
      { path: '/', url: '/' },
    );
    await user.click(screen.getByRole('button', { name: /^Status: In progress/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Completed' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Complete job #1181?');
    expect(dialog).toHaveTextContent('Completed jobs cannot be edited or reopened.');
    expect(onStatusChange).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Keep in progress' }));

    expect(screen.getByRole('button', { name: /^Status: In progress/ })).toBeInTheDocument();
    expect(onStatusChange).not.toHaveBeenCalled();
    expect(api.find('PATCH', '/api/jobs/job_1/status')).toHaveLength(0);
  });

  it('completes once when the dialog is confirmed', async () => {
    const onStatusChange = vi.fn();
    const api = stubApi({ 'PATCH /api/jobs/:id/status': () => ({ job: { id: 'job_1' } }) });
    const { user } = renderPage(
      <JobStatusControl
        jobId="job_1"
        jobNumber={1181}
        status="in_progress"
        hasCrew
        scheduledDate={PAST_DATE}
        onScheduleRequest={onScheduleRequest}
        onStatusChange={onStatusChange}
      />,
      { path: '/', url: '/' },
    );

    await user.click(screen.getByRole('button', { name: /^Status: In progress/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Completed' }));
    await user.click(await screen.findByRole('button', { name: 'Complete job' }));

    expect(await screen.findByText('Job marked as completed.')).toBeInTheDocument();
    expect(onStatusChange).toHaveBeenCalledExactlyOnceWith('completed');
    expect(api.find('PATCH', '/api/jobs/job_1/status')).toHaveLength(1);
  });

  it('asks before starting a job ahead of its day and sends nothing when declined', async () => {
    const onStatusChange = vi.fn();
    const api = stubApi({ 'PATCH /api/jobs/:id/status': () => ({ job: { id: 'job_1' } }) });
    const { user } = renderPage(
      <JobStatusControl
        jobId="job_1"
        jobNumber={1181}
        status="scheduled"
        hasCrew
        scheduledDate={FUTURE_DATE}
        onScheduleRequest={onScheduleRequest}
        onStatusChange={onStatusChange}
      />,
      { path: '/', url: '/' },
    );

    await user.click(screen.getByRole('button', { name: /^Status: Scheduled/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as In progress' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Start job #1181 early?');
    expect(dialog).toHaveTextContent('It is scheduled for Dec 31, 2999.');
    await user.click(within(dialog).getByRole('button', { name: 'Keep scheduled' }));

    expect(onStatusChange).not.toHaveBeenCalled();
    expect(api.find('PATCH', '/api/jobs/job_1/status')).toHaveLength(0);
  });

  it('does not ask for a status that can be changed back', async () => {
    const api = stubApi({ 'PATCH /api/jobs/:id/status': () => ({ job: { id: 'job_1' } }) });
    const { user } = renderPage(
      <JobStatusControl
        jobId="job_1"
        jobNumber={1181}
        status="scheduled"
        hasCrew
        scheduledDate={PAST_DATE}
        onScheduleRequest={onScheduleRequest}
      />,
      { path: '/', url: '/' },
    );

    await user.click(screen.getByRole('button', { name: /^Status: Scheduled/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Cancelled' }));

    await waitFor(() => expect(api.find('PATCH', '/api/jobs/job_1/status')).toHaveLength(1));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('leaves focus on the tag when opened with the mouse, so no item looks hovered', async () => {
    const { user } = renderControl(
      <JobStatusControl
        jobId="job_1"
        jobNumber={1181}
        status="scheduled"
        hasCrew
        scheduledDate={PAST_DATE}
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
        jobNumber={1181}
        status="scheduled"
        hasCrew
        scheduledDate={PAST_DATE}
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
