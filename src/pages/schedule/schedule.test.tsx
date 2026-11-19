import { addDays, getTodayUtc, getWeekStart } from '@shared/helpers';
import type { ScheduleInterface } from '@shared/types';
import { screen } from '@testing-library/react';
import { Grid } from 'antd';
import { describe, expect, it, vi } from 'vitest';

import { createJobListItem, renderPage, stubApi } from '@/testing';

import { SchedulePage } from './schedule';

const DESKTOP_SCREENS = { xs: true, sm: true, md: true, lg: true };
const TABLET_SCREENS = { xs: true, sm: true, md: true, lg: false };

const createSchedule = (): ScheduleInterface => {
  const weekStart = getWeekStart(getTodayUtc());

  return {
    weekStart,
    weekEnd: addDays(weekStart, 6),
    crews: [
      {
        id: 'crew_oak',
        name: 'Oak Crew',
        color: '#2f7d4f',
        jobs: [
          createJobListItem({ scheduledDate: getTodayUtc(), clientName: 'Riverside Office Park' }),
        ],
      },
    ],
    unassignedJobs: [],
  };
};

const renderSchedule = () => {
  stubApi({ 'GET /api/schedule': () => createSchedule() });

  return renderPage(<SchedulePage />, { path: '/schedule', url: '/schedule' });
};

describe('SchedulePage layout', () => {
  it('shows the week grid with "New job" on a desktop', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    renderSchedule();

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /New job/ })).toBeInTheDocument();
  });

  // Seven days do not fit a tablet: the grid showed ~4.5 columns with cut client names.
  it('shows the day strip and the agenda of the day on a tablet', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(TABLET_SCREENS);
    renderSchedule();

    expect(await screen.findByText('Riverside Office Park · Austin')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    // One way to add a job: the agenda's "Add job" for the selected day.
    expect(screen.getByRole('button', { name: /Add job/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /New job/ })).not.toBeInTheDocument();
  });
});
