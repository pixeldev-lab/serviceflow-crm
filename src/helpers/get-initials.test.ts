import { describe, expect, it } from 'vitest';

import { getInitials } from './get-initials';

describe('getInitials', () => {
  it('takes the first letters of the first two words', () => {
    expect(getInitials('Riverside Office Park')).toBe('RO');
    expect(getInitials('  emily   henderson ')).toBe('EH');
    expect(getInitials('Cher')).toBe('C');
    expect(getInitials('')).toBe('');
  });
});
