import { describe, expect, it } from 'vitest';

import { priceTextSchema } from './service-input.ts';

describe('priceTextSchema', () => {
  it.each([
    ['65', 6500],
    ['$65', 6500],
    ['1,250.50', 125_050],
    [' 0.1 ', 10],
    ['19.99', 1999],
  ])('reads %j as %d cents', (input, cents) => {
    expect(priceTextSchema.parse(input)).toBe(cents);
  });

  it.each([
    ['', 'Enter a price'],
    ['abc', 'Use an amount, e.g. 65.00'],
    ['1.999', 'Use an amount, e.g. 65.00'],
    ['-5', 'Use an amount, e.g. 65.00'],
    ['100000.01', 'Price must be at most $100,000'],
  ])('reports %j with "%s"', (input, message) => {
    expect(priceTextSchema.safeParse(input).error?.issues[0]?.message).toBe(message);
  });
});
