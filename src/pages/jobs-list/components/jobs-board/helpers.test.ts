import { describe, expect, it } from 'vitest';

import { createJobListItem } from '@/testing';

import { canDrag, getBlockedMessage, getDropAction } from './helpers';

const newJob = createJobListItem({ status: 'new', crewId: null });
const scheduledJob = createJobListItem({ status: 'scheduled', scheduledDate: '2020-01-06' });
const startedJob = createJobListItem({ status: 'in_progress' });
const cancelledJob = createJobListItem({ status: 'cancelled' });

describe('getDropAction', () => {
  it('does nothing on the job’s own column', () => {
    expect(getDropAction(newJob, 'new')).toBe('none');
  });

  it('asks for a crew when a new job has none', () => {
    expect(getDropAction(newJob, 'scheduled')).toBe('choose_crew');
    expect(getDropAction({ ...newJob, crewId: 'crew_oak' }, 'scheduled')).toBe('change');
  });

  it('asks to confirm Completed, which is final', () => {
    expect(getDropAction(startedJob, 'completed')).toBe('confirm_completion');
  });

  it('asks to confirm a start before the job’s day', () => {
    const futureJob = createJobListItem({ status: 'scheduled', scheduledDate: '2999-12-31' });

    expect(getDropAction(futureJob, 'in_progress')).toBe('confirm_start');
    expect(getDropAction(futureJob, 'cancelled')).toBe('change');
  });

  it('changes the other allowed statuses right away', () => {
    expect(getDropAction(scheduledJob, 'in_progress')).toBe('change');
    expect(getDropAction(scheduledJob, 'cancelled')).toBe('change');
    expect(getDropAction(startedJob, 'cancelled')).toBe('change');
    expect(getDropAction(cancelledJob, 'new')).toBe('change');
  });

  it('blocks what the lifecycle does not allow', () => {
    expect(getDropAction(newJob, 'completed')).toBe('blocked');
    expect(getDropAction(startedJob, 'new')).toBe('blocked');
    expect(getDropAction(cancelledJob, 'scheduled')).toBe('blocked');
  });
});

describe('getBlockedMessage', () => {
  it('names the columns the job can go to', () => {
    expect(getBlockedMessage('new')).toBe('New jobs can only move to Scheduled or Cancelled.');
    expect(getBlockedMessage('scheduled')).toBe(
      'Scheduled jobs can only move to In progress, New or Cancelled.',
    );
    expect(getBlockedMessage('in_progress')).toBe(
      'In progress jobs can only move to Completed, Scheduled or Cancelled.',
    );
    expect(getBlockedMessage('cancelled')).toBe('Cancelled jobs can only move to New.');
  });
});

describe('canDrag', () => {
  it('leaves completed jobs in place', () => {
    expect(canDrag(createJobListItem({ status: 'completed' }))).toBe(false);
    expect(canDrag(cancelledJob)).toBe(true);
  });
});
