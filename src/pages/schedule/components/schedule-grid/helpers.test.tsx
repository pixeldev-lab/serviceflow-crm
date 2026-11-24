import type { JobListItemInterface, ScheduleInterface } from '@shared/types';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createJobListItem } from '@/testing';

import { getNarrowDates, isOverVisibleCells } from './helpers';

const FRIDAY = '2026-11-27';
const SATURDAY = '2026-11-28';
const SUNDAY = '2026-11-29';

const createSchedule = (
  crewJobs: JobListItemInterface[],
  unassignedJobs: JobListItemInterface[] = [],
): ScheduleInterface => ({
  weekStart: '2026-11-23',
  weekEnd: SUNDAY,
  crews: [{ id: 'crew_oak', name: 'Oak Crew', color: '#2f7d4f', jobs: crewJobs }],
  unassignedJobs,
});

describe('getNarrowDates', () => {
  it('narrows an empty weekend, never an empty working day', () => {
    expect(getNarrowDates(createSchedule([]), FRIDAY)).toEqual([SATURDAY, SUNDAY]);
  });

  it('keeps a weekend day that has a job of a crew or without one', () => {
    const job = createJobListItem({ scheduledDate: SATURDAY });

    expect(getNarrowDates(createSchedule([job]), FRIDAY)).toEqual([SUNDAY]);
    expect(
      getNarrowDates(createSchedule([job], [{ ...job, scheduledDate: SUNDAY }]), FRIDAY),
    ).toEqual([]);
  });

  it('keeps today', () => {
    expect(getNarrowDates(createSchedule([]), SATURDAY)).toEqual([SUNDAY]);
  });
});

const createRect = (left: number, top: number, width: number, height: number): DOMRect =>
  new DOMRect(left, top, width, height);

/** A frame of 900 × 500 px at (300, 200) with a 120 × 43 px sticky corner. */
const createFrame = (): HTMLElement => {
  const frame = document.createElement('div');
  frame.innerHTML = '<table><thead><tr><th></th></tr></thead></table>';
  vi.spyOn(frame, 'getBoundingClientRect').mockReturnValue(createRect(300, 200, 900, 500));
  vi.spyOn(frame.querySelector('th') as HTMLElement, 'getBoundingClientRect').mockReturnValue(
    createRect(300, 200, 120, 43),
  );

  return frame;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('isOverVisibleCells', () => {
  it('accepts a point over the cells', () => {
    expect(isOverVisibleCells(createFrame(), { x: 600, y: 400 })).toBe(true);
  });

  it('refuses the sticky days and crews, where scrolled cells lie underneath', () => {
    expect(isOverVisibleCells(createFrame(), { x: 600, y: 220 })).toBe(false);
    expect(isOverVisibleCells(createFrame(), { x: 350, y: 400 })).toBe(false);
  });

  it('refuses the page around the frame, where cells are scrolled out', () => {
    expect(isOverVisibleCells(createFrame(), { x: 600, y: 720 })).toBe(false);
    expect(isOverVisibleCells(createFrame(), { x: 600, y: 120 })).toBe(false);
    expect(isOverVisibleCells(createFrame(), { x: 1250, y: 400 })).toBe(false);
  });

  it('refuses a drag without a pointer', () => {
    expect(isOverVisibleCells(createFrame(), null)).toBe(false);
  });
});
