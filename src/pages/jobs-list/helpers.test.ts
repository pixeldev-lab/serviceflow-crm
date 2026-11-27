import { describe, expect, it } from 'vitest';

import { getResetPatch } from './helpers';

describe('getResetPatch', () => {
  it('clears only the given filters', () => {
    expect(getResetPatch(['priority', 'dates'])).toEqual({
      priority: [],
      dateFrom: undefined,
      dateTo: undefined,
    });
    expect(getResetPatch(['invoice'])).toEqual({ invoice: undefined });
  });
});
