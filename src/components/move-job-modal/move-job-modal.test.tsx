import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createJobListItem, renderPage, TEAM } from '@/testing';

import { MoveJobModal } from './move-job-modal';

describe('MoveJobModal', () => {
  it('can move as soon as another date is typed, with the picker still open', async () => {
    const onMove = vi.fn().mockResolvedValue(true);
    const { user } = renderPage(
      <MoveJobModal
        job={createJobListItem({ scheduledDate: '2026-11-20', crewId: 'crew_oak' })}
        crews={TEAM.crews}
        onMove={onMove}
        onClose={vi.fn()}
      />,
      { path: '/schedule', url: '/schedule' },
    );
    const date = screen.getByRole('textbox', { name: 'Date' });
    const move = screen.getByRole('button', { name: 'Move' });

    await waitFor(() => {
      expect(move).toBeDisabled();
    });
    await user.clear(date);
    await user.type(date, 'Nov 24, 2026');
    await waitFor(() => {
      expect(move).toBeEnabled();
    });
    await user.click(move);

    await waitFor(() => {
      expect(onMove).toHaveBeenCalledWith(expect.objectContaining({ scheduledDate: '2026-11-24' }));
    });
  });
});
