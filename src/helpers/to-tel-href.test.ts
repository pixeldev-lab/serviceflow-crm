import { describe, expect, it } from 'vitest';

import { toTelHref } from './to-tel-href';

describe('toTelHref', () => {
  it('keeps digits and the plus sign', () => {
    expect(toTelHref('(512) 555-0142')).toBe('tel:5125550142');
    expect(toTelHref('+1 512.555.0142')).toBe('tel:+15125550142');
  });
});
