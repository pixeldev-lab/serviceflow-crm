import { describe, expect, it } from 'vitest';

import type { ClientInputValuesType } from './client-input.ts';
import { clientInputSchema, propertyInputSchema } from './client-input.ts';

const property = {
  label: 'Home',
  street: '12 Elm Street',
  city: 'Austin',
  state: 'tx',
  zip: '78701',
  areaSqft: '4,500',
};

const validClient: ClientInputValuesType = {
  type: 'residential',
  name: 'Aaron Brennan',
  contactName: '',
  email: 'aaron@example.com',
  phone: '(512) 555-0142',
  tags: ['VIP'],
  notes: '',
  properties: [property],
};

describe('propertyInputSchema', () => {
  it('normalizes the state code and reads the area with separators', () => {
    expect(propertyInputSchema.parse(property)).toMatchObject({ state: 'TX', areaSqft: 4500 });
  });

  it.each([
    ['', 'Enter the area in square feet'],
    ['big', 'Use digits only, e.g. 4500'],
    ['4500.5', 'Use a whole number'],
    ['50', 'Area must be at least 100 sq ft'],
  ])('reports area %j with "%s"', (areaSqft, message) => {
    const result = propertyInputSchema.safeParse({ ...property, areaSqft });

    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it('accepts ZIP+4 and rejects short codes', () => {
    expect(propertyInputSchema.safeParse({ ...property, zip: '78701-1234' }).success).toBe(true);
    expect(propertyInputSchema.safeParse({ ...property, zip: '7870' }).success).toBe(false);
  });
});

describe('clientInputSchema', () => {
  it('accepts a residential client without a contact person', () => {
    expect(clientInputSchema.safeParse(validClient).success).toBe(true);
  });

  it('needs a contact person for a commercial client', () => {
    const result = clientInputSchema.safeParse({ ...validClient, type: 'commercial' });

    expect(result.error?.issues).toMatchObject([
      { path: ['contactName'], message: 'Enter the contact person for a commercial client' },
    ]);
  });

  it('needs at least one property', () => {
    const result = clientInputSchema.safeParse({ ...validClient, properties: [] });

    expect(result.error?.issues[0]?.message).toBe('Add at least one property');
  });

  it('removes duplicate tags', () => {
    const client = clientInputSchema.parse({ ...validClient, tags: ['VIP', 'Gate code', 'VIP'] });

    expect(client.tags).toEqual(['VIP', 'Gate code']);
  });

  it('rejects an invalid email', () => {
    const result = clientInputSchema.safeParse({ ...validClient, email: 'aaron@' });

    expect(result.error?.issues[0]?.message).toBe('Enter a valid email');
  });
});
