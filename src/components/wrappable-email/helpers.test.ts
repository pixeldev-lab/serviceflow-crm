import { describe, expect, it } from 'vitest';

import { splitEmailForWrap } from './helpers';

describe('splitEmailForWrap', () => {
  it('breaks after "@" and before each dot', () => {
    expect(splitEmailForWrap('andrew.kowalski@mail.example')).toEqual([
      'andrew',
      '.kowalski@',
      'mail',
      '.example',
    ]);
  });

  it('keeps the parts in order, so they join back into the email', () => {
    const email = 'karen@riversideofficepark.example';

    expect(splitEmailForWrap(email).join('')).toBe(email);
  });

  it('returns text without "@" or dots as one part', () => {
    expect(splitEmailForWrap('office')).toEqual(['office']);
  });
});
