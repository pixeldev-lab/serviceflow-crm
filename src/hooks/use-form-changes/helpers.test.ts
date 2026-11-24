import { clientInputBaseSchema, jobInputSchema } from '@shared/schemas';
import { describe, expect, it } from 'vitest';

import { toComparableInput } from './helpers';

const contactSchema = clientInputBaseSchema.pick({ name: true, tags: true });
const contact = { name: 'Aaron Brennan', tags: ['VIP'] };

const job = {
  clientId: 'cli_011',
  propertyId: 'prp_011_1',
  crewId: null,
  title: 'Spring cleanup',
  scheduledDate: '2026-11-20',
  startTime: '09:00',
  durationMinutes: 60,
  priority: 'medium',
  lineItems: [{ serviceId: 'svc_mowing', quantity: '1' }],
  notes: '',
};

describe('toComparableInput', () => {
  it('is the same for values that send the same request', () => {
    expect(toComparableInput(contactSchema, { ...contact, name: ' Aaron Brennan ' })).toBe(
      toComparableInput(contactSchema, contact),
    );
    expect(
      toComparableInput(jobInputSchema, {
        ...job,
        lineItems: [{ serviceId: 'svc_mowing', quantity: '1.0' }],
      }),
    ).toBe(toComparableInput(jobInputSchema, job));
  });

  it('differs for another value, also one the schema refuses', () => {
    const saved = toComparableInput(contactSchema, contact);

    expect(toComparableInput(contactSchema, { ...contact, tags: [] })).not.toBe(saved);
    expect(toComparableInput(contactSchema, { ...contact, name: '' })).not.toBe(saved);
  });

  it('is the same for an unchanged record the schema refuses', () => {
    const refused = { ...contact, name: 'A' };

    expect(toComparableInput(contactSchema, { ...refused })).toBe(
      toComparableInput(contactSchema, refused),
    );
  });
});
