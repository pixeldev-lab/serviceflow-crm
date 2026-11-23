import {
  CITIES,
  CLIENT_NOTES,
  CLIENT_TAGS,
  COMMERCIAL_CLIENTS,
  FIRST_NAMES,
  LAST_NAMES,
  MINUTES_PER_DAY,
  STATE,
  STREET_NAMES,
  TARGET_COUNTS,
} from '../constants.ts';
import { formatPhone, generateUnique, padNumber, toSlug } from '../helpers.ts';
import type {
  ClientSeedInterface,
  ClientsResultInterface,
  PropertySeedInterface,
  RandomInterface,
} from '../types.ts';

const SECOND_PROPERTY_LABELS = ['Rental house', 'Lake house', "Parents' home"];

/** Working days since a client was added: before any of their jobs, at most 2.5 years ago. */
const CLIENT_AGE_DAYS: [number, number] = [165, 640];

const getCreatedMinute = (random: RandomInterface): number =>
  -random.int(CLIENT_AGE_DAYS[0], CLIENT_AGE_DAYS[1]) * MINUTES_PER_DAY +
  random.int(9 * 60, 17 * 60);

export const buildClients = (random: RandomInterface): ClientsResultInterface => {
  const clients: ClientSeedInterface[] = [];
  const properties: PropertySeedInterface[] = [];
  const usedLastNames = new Set<string>();
  const usedStreets = new Set<string>();

  const createProperty = (clientId: string, label: string, areaRange: [number, number]) => {
    const street = generateUnique(
      usedStreets,
      () => `${random.int(100, 9800)} ${random.pick(STREET_NAMES)}`,
    );
    const location = random.pick(CITIES);

    properties.push({
      id: `prop_${padNumber(properties.length + 1, 3)}`,
      clientId,
      label,
      street,
      city: location.city,
      state: STATE,
      zip: location.zip,
      areaSqft: Math.round(random.int(areaRange[0], areaRange[1]) / 100) * 100,
    });
  };

  for (let index = 0; index < TARGET_COUNTS.residentialClients; index += 1) {
    const firstName = random.pick(FIRST_NAMES);
    const lastName = generateUnique(usedLastNames, () => random.pick(LAST_NAMES));
    const id = `cli_${padNumber(clients.length + 1, 3)}`;
    const name = `${firstName} ${lastName}`;

    clients.push({
      id,
      name,
      type: 'residential',
      contactName: name,
      email: `${toSlug(name)}@mail.example`,
      phone: formatPhone(100 + clients.length),
      tags: random.pickMany(CLIENT_TAGS, random.int(0, 2)),
      notes: random.pick(CLIENT_NOTES),
      createdMinute: getCreatedMinute(random),
    });

    createProperty(id, 'Home', [4_000, 16_000]);

    if (random.chance(0.15)) {
      createProperty(id, random.pick(SECOND_PROPERTY_LABELS), [3_000, 10_000]);
    }
  }

  COMMERCIAL_CLIENTS.slice(0, TARGET_COUNTS.commercialClients).forEach((commercialClient) => {
    const id = `cli_${padNumber(clients.length + 1, 3)}`;
    const contactFirstName = commercialClient.contactName.replace(/^Dr\. /, '').split(' ')[0] ?? '';

    clients.push({
      id,
      name: commercialClient.name,
      type: 'commercial',
      contactName: commercialClient.contactName,
      email: `${toSlug(contactFirstName)}@${toSlug(commercialClient.name).replaceAll('.', '')}.example`,
      phone: formatPhone(100 + clients.length),
      tags: ['Maintenance plan', ...random.pickMany(['VIP', 'Prefers email', 'Gate code'], 1)],
      notes: random.pick(CLIENT_NOTES),
      createdMinute: getCreatedMinute(random),
    });

    commercialClient.propertyLabels.forEach((label) => {
      createProperty(id, label, [15_000, 120_000]);
    });
  });

  return { clients, properties };
};
