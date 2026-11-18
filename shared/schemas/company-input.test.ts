import { describe, expect, it } from 'vitest';

import { companyInputSchema, taxRatePercentTextSchema } from './company-input.ts';

describe('taxRatePercentTextSchema', () => {
  it.each([
    ['8.25', 825],
    ['8.25 %', 825],
    ['0', 0],
    ['25', 2500],
  ])('reads %j as %d basis points', (input, bps) => {
    expect(taxRatePercentTextSchema.parse(input)).toBe(bps);
  });

  it.each([
    ['', 'Enter the tax rate'],
    ['eight', 'Use a percent, e.g. 8.25'],
    ['8.125', 'Use a percent, e.g. 8.25'],
    ['25.01', 'Tax rate must be at most 25%'],
  ])('reports %j with "%s"', (input, message) => {
    expect(taxRatePercentTextSchema.safeParse(input).error?.issues[0]?.message).toBe(message);
  });
});

describe('companyInputSchema', () => {
  const company = {
    name: 'GreenLeaf Landscaping',
    email: 'hello@greenleaf.com',
    phone: '+1 512 555 0100',
    website: 'greenleaf.com',
    address: '400 Congress Ave, Austin, TX',
    taxRateBps: 825,
    paymentTermsDays: 14,
  };

  it('accepts a website with or without a scheme', () => {
    expect(companyInputSchema.safeParse(company).success).toBe(true);
    expect(
      companyInputSchema.safeParse({ ...company, website: 'https://greenleaf.com/about' }).success,
    ).toBe(true);
  });

  it('limits payment terms to 90 days', () => {
    const result = companyInputSchema.safeParse({ ...company, paymentTermsDays: 120 });

    expect(result.error?.issues[0]?.message).toBe('Payment terms must be at most 90 days');
  });
});
