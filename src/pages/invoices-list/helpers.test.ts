import { describe, expect, it } from 'vitest';

import { getActivePaidPreset, toPaidDatesPatch, toStatusPatch } from './helpers';

const NO_DATES = { paidFrom: undefined, paidTo: undefined };

describe('toStatusPatch', () => {
  it('keeps the payment dates only with the status Paid', () => {
    expect(toStatusPatch(['paid'])).toEqual({ status: ['paid'] });
    expect(toStatusPatch(['paid', 'overdue'])).toEqual({
      status: ['paid', 'overdue'],
      ...NO_DATES,
    });
    expect(toStatusPatch([])).toEqual({ status: [], ...NO_DATES });
  });

  it('names the cleared dates, so they leave the URL', () => {
    expect(Object.keys(toStatusPatch([]))).toEqual(['status', 'paidFrom', 'paidTo']);
  });
});

describe('toPaidDatesPatch', () => {
  it('shows paid invoices once a date is chosen', () => {
    expect(toPaidDatesPatch({ paidFrom: '2026-11-01', paidTo: undefined })).toEqual({
      paidFrom: '2026-11-01',
      paidTo: undefined,
      status: ['paid'],
    });
  });

  it('keeps the status when the dates are cleared', () => {
    expect(toPaidDatesPatch(NO_DATES)).toEqual(NO_DATES);
  });
});

describe('getActivePaidPreset', () => {
  const getKey = (paidFrom: string | undefined, paidTo: string | undefined, today: string) =>
    getActivePaidPreset({ paidFrom, paidTo }, today)?.key;

  it('finds the preset of a range, over the turn of a year too', () => {
    expect(getKey('2026-11-01', '2026-11-23', '2026-11-23')).toBe('this-month');
    expect(getKey('2026-10-01', '2026-10-31', '2026-11-23')).toBe('last-month');
    expect(getKey('2026-10-25', '2026-11-23', '2026-11-23')).toBe('last-30');
    expect(getKey('2026-12-01', '2026-12-31', '2027-01-05')).toBe('last-month');
  });

  it('finds no preset for other ranges', () => {
    expect(getKey('2026-11-02', '2026-11-23', '2026-11-23')).toBeUndefined();
    expect(getKey(undefined, undefined, '2026-11-23')).toBeUndefined();
  });
});
