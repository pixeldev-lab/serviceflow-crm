import { jobInputBaseSchema } from '@shared/schemas';
import { describe, expect, it } from 'vitest';

import { toFormFieldErrors, toZodFieldErrors } from './to-form-field-errors';

describe('toFormFieldErrors', () => {
  it('turns API paths into form field names with numeric indexes', () => {
    expect(
      toFormFieldErrors([{ path: 'lineItems.1.quantity', message: 'Enter a quantity' }]),
    ).toEqual([{ name: ['lineItems', 1, 'quantity'], errors: ['Enter a quantity'] }]);
  });

  it('renames fields the form edits under another name', () => {
    expect(
      toFormFieldErrors([{ path: 'unitPriceCents', message: 'Too high' }], {
        unitPriceCents: 'unitPrice',
      }),
    ).toEqual([{ name: ['unitPrice'], errors: ['Too high'] }]);
  });
});

describe('toZodFieldErrors', () => {
  it('maps zod issues to the same shape', () => {
    const result = jobInputBaseSchema.shape.lineItems.safeParse([
      { serviceId: 'svc_mowing', quantity: 'two' },
    ]);

    expect(result.error && toZodFieldErrors(result.error)).toEqual([
      { name: [0, 'quantity'], errors: ['Use a number, e.g. 2 or 1.5'] },
    ]);
  });
});
