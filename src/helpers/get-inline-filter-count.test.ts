import { describe, expect, it } from 'vitest';

import { getInlineFilterCount } from './get-inline-filter-count';

const STEPS = [
  { minWidth: 1000, count: 4 },
  { minWidth: 700, count: 2 },
  { minWidth: 0, count: 1 },
];

describe('getInlineFilterCount', () => {
  it('takes the widest step that fits', () => {
    expect(getInlineFilterCount(1200, STEPS)).toBe(4);
    expect(getInlineFilterCount(1000, STEPS)).toBe(4);
    expect(getInlineFilterCount(999, STEPS)).toBe(2);
    expect(getInlineFilterCount(700, STEPS)).toBe(2);
    expect(getInlineFilterCount(699, STEPS)).toBe(1);
  });

  it('shows every filter until the toolbar is measured', () => {
    expect(getInlineFilterCount(0, STEPS)).toBe(4);
  });

  it('keeps room for fields wider than the steps count', () => {
    expect(getInlineFilterCount(1023, STEPS, 24)).toBe(2);
    expect(getInlineFilterCount(1024, STEPS, 24)).toBe(4);
    expect(getInlineFilterCount(0, STEPS, 24)).toBe(4);
  });
});
