import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { chooseSelectOption, createJobListItem, renderPage, stubApi, TEAM } from '@/testing';

import { TodayJobsCard } from './today-jobs-card';

/** The crew select ignores clicks until the closed menu's motion is over (jsdom). */
const MENU_MOTION_MS = 500;

const JOB = createJobListItem({
  id: 'job_new',
  number: 1001,
  status: 'new',
  crewId: null,
  crewName: null,
  crewColor: null,
});

describe('TodayJobsCard', () => {
  it('asks for a crew before a job without one is scheduled', async () => {
    const api = stubApi({
      'GET /api/team': () => TEAM,
      'PATCH /api/jobs/:id/schedule': () => ({ job: { ...JOB, status: 'scheduled' } }),
    });
    const { user, queryClient } = renderPage(
      <TodayJobsCard jobs={[JOB]} today={JOB.scheduledDate} />,
      { path: '/', url: '/' },
    );
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));

    await user.click(screen.getByRole('button', { name: /^Status: New/ }));
    await user.click(await screen.findByRole('menuitem', { name: /Mark as Scheduled/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Schedule job #1001' });
    await new Promise((resolve) => setTimeout(resolve, MENU_MOTION_MS));
    await chooseSelectOption(user, 'Crew', 'Cedar Crew');
    await user.click(within(dialog).getByRole('button', { name: 'Schedule' }));

    await waitFor(() => {
      expect(api.find('PATCH', '/api/jobs/job_new/schedule')[0]?.body).toEqual({
        scheduledDate: JOB.scheduledDate,
        crewId: 'crew_cedar',
      });
    });
  });
});
