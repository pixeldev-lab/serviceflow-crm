import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderPage, stubApi } from '@/testing';

import { JobsBulkActions } from './jobs-bulk-actions';

const onDone = vi.fn<VoidFunction>();

const renderBulkActions = () => {
  const api = stubApi({
    'POST /api/jobs/bulk': () => ({ updatedCount: 2, scheduledCount: 0, skipped: [] }),
  });
  const { user } = renderPage(
    <JobsBulkActions jobIds={['job_1', 'job_2']} team={undefined} onDone={onDone} />,
    { path: '/', url: '/' },
  );

  return { api, user };
};

describe('JobsBulkActions: change status', () => {
  it('asks once before completing the selected jobs', async () => {
    const { api, user } = renderBulkActions();

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Completed' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Complete 2 selected jobs?');
    expect(dialog).toHaveTextContent('Only jobs in progress will be completed');
    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(0);

    await user.click(within(dialog).getByRole('button', { name: 'Complete jobs' }));

    expect(await screen.findByText('2 jobs updated.')).toBeInTheDocument();
    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(1);
    expect(api.find('POST', '/api/jobs/bulk')[0].body).toEqual({
      action: 'change_status',
      jobIds: ['job_1', 'job_2'],
      status: 'completed',
    });
  });

  it('changes nothing and keeps the selection when declined', async () => {
    const { api, user } = renderBulkActions();
    onDone.mockClear();

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Completed' }));
    await user.click(await screen.findByRole('button', { name: 'Keep as is' }));

    expect(onDone).not.toHaveBeenCalled();
    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(0);
  });

  it('does not ask for other statuses', async () => {
    const { api, user } = renderBulkActions();

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Cancelled' }));

    await waitFor(() => expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(1));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
