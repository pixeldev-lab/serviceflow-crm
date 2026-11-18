import { describe, expect, it } from 'vitest';

import { pluralize } from './pluralize';

describe('pluralize', () => {
  it('uses the singular only for one', () => {
    expect(pluralize(1, 'client')).toBe('1 client');
    expect(pluralize(0, 'client')).toBe('0 clients');
    expect(pluralize(3, 'property', 'properties')).toBe('3 properties');
  });
});
