/**
 * Generates the demo template as SQL (tpl_* tables) with dates stored as working-day offsets
 * from today.
 * Usage: node scripts/generate-seed/generate-seed.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

import {
  buildActivities,
  buildClients,
  buildInvoices,
  buildJobs,
  buildPropertyPhotos,
  getJobPhotos,
  getServiceImage,
} from './builders/index.ts';
import {
  COMPANY_PROFILE,
  CREW_MEMBERS,
  CREWS,
  MINUTES_PER_DAY,
  OUTPUT_FILE,
  RANDOM_SEED,
  SERVICES,
} from './constants.ts';
import {
  buildInsertStatements,
  createRandom,
  formatPhone,
  getStartOfTodayUtc,
  getWorkingDate,
  toSlug,
} from './helpers.ts';

const TEMPLATE_TABLES = [
  'tpl_activities',
  'tpl_invoices',
  'tpl_jobs',
  'tpl_properties',
  'tpl_clients',
  'tpl_services',
  'tpl_crew_members',
  'tpl_crews',
  'tpl_company_profile',
];

const random = createRandom(RANDOM_SEED);
const today = getStartOfTodayUtc();
const { clients, properties } = buildClients(random);
const jobs = buildJobs({ random, today, clients, properties });
const invoices = buildInvoices(random, jobs);
const activities = buildActivities({ clients, jobs, invoices });
const propertyPhotos = buildPropertyPhotos(clients, properties);

const statements = [
  ...TEMPLATE_TABLES.map((table) => `DELETE FROM ${table};`),
  ...buildInsertStatements('tpl_company_profile', [
    {
      id: 1,
      name: COMPANY_PROFILE.name,
      email: COMPANY_PROFILE.email,
      phone: COMPANY_PROFILE.phone,
      website: COMPANY_PROFILE.website,
      address: COMPANY_PROFILE.address,
      tax_rate_bps: COMPANY_PROFILE.taxRateBps,
      payment_terms_days: COMPANY_PROFILE.paymentTermsDays,
    },
  ]),
  ...buildInsertStatements(
    'tpl_crews',
    CREWS.map((crew) => ({ id: crew.id, name: crew.name, color: crew.color })),
  ),
  ...buildInsertStatements(
    'tpl_crew_members',
    CREW_MEMBERS.map((member, index) => ({
      id: member.id,
      crew_id: member.crewId,
      name: member.name,
      role: member.role,
      email: `${toSlug(member.name)}@greenleaf.example`,
      phone: formatPhone(200 + index),
      skills: JSON.stringify(member.skills),
      color: member.color,
    })),
  ),
  ...buildInsertStatements(
    'tpl_services',
    SERVICES.map((service) => ({
      id: service.id,
      name: service.name,
      category: service.category,
      description: service.description,
      unit: service.unit,
      unit_price_cents: service.unitPriceCents,
      duration_minutes: service.durationMinutes,
      image: getServiceImage(service.id),
      is_active: 1,
    })),
  ),
  ...buildInsertStatements(
    'tpl_clients',
    clients.map((client) => ({
      id: client.id,
      name: client.name,
      type: client.type,
      contact_name: client.contactName,
      email: client.email,
      phone: client.phone,
      tags: JSON.stringify(client.tags),
      notes: client.notes,
      created_minute: client.createdMinute,
    })),
  ),
  ...buildInsertStatements(
    'tpl_properties',
    properties.map((property) => ({
      id: property.id,
      client_id: property.clientId,
      label: property.label,
      street: property.street,
      city: property.city,
      state: property.state,
      zip: property.zip,
      area_sqft: property.areaSqft,
      photo: propertyPhotos.get(property.id) ?? null,
    })),
  ),
  ...buildInsertStatements(
    'tpl_jobs',
    jobs.map((job) => ({
      id: job.id,
      number: job.number,
      client_id: job.clientId,
      property_id: job.propertyId,
      crew_id: job.crewId,
      title: job.title,
      scheduled_day: job.scheduledDay,
      start_time: job.startTime,
      duration_minutes: job.durationMinutes,
      status: job.status,
      priority: job.priority,
      line_items: JSON.stringify(job.lineItems),
      total_cents: job.totalCents,
      notes: job.notes,
      photos: JSON.stringify(getJobPhotos(job)),
      status_history: JSON.stringify(job.statusHistory),
      created_minute: job.createdMinute,
      updated_minute: job.updatedMinute,
    })),
  ),
  ...buildInsertStatements(
    'tpl_invoices',
    invoices.map((invoice) => ({
      id: invoice.id,
      number: invoice.number,
      job_id: invoice.jobId,
      client_id: invoice.clientId,
      issue_day: invoice.issueDay,
      due_day: invoice.dueDay,
      line_items: JSON.stringify(invoice.lineItems),
      subtotal_cents: invoice.subtotalCents,
      tax_cents: invoice.taxCents,
      total_cents: invoice.totalCents,
      status: invoice.status,
      sent_minute: invoice.sentMinute,
      paid_minute: invoice.paidMinute,
      created_minute: invoice.createdMinute,
    })),
  ),
  ...buildInsertStatements(
    'tpl_activities',
    activities.map((activity) => ({
      id: activity.id,
      type: activity.type,
      entity_type: activity.entityType,
      entity_id: activity.entityId,
      message: activity.message,
      created_minute: activity.createdMinute,
    })),
  ),
];

mkdirSync(dirname(OUTPUT_FILE), { recursive: true });
writeFileSync(OUTPUT_FILE, `${statements.join('\n\n')}\n`);

const countBy = <T>(items: T[], getKey: (item: T) => string) =>
  items.reduce<Record<string, number>>((result, item) => {
    const key = getKey(item);
    result[key] = (result[key] ?? 0) + 1;

    return result;
  }, {});

const totalRows =
  1 +
  CREWS.length +
  CREW_MEMBERS.length +
  SERVICES.length +
  clients.length +
  properties.length +
  jobs.length +
  invoices.length +
  activities.length;

console.log(
  `Template written to ${OUTPUT_FILE} (${totalRows} rows, today = ${today.toISOString().slice(0, 10)})`,
);
console.table({
  clients: clients.length,
  properties: properties.length,
  jobs: jobs.length,
  invoices: invoices.length,
  activities: activities.length,
});
console.log(
  'Jobs by status:',
  countBy(jobs, (job) => job.status),
);
console.log(
  'Invoices by status:',
  countBy(invoices, (invoice) => invoice.status),
);
console.log(
  'Overdue invoices:',
  invoices.filter(
    (invoice) =>
      invoice.status === 'sent' &&
      getWorkingDate(today, invoice.issueDay).getTime() +
        COMPANY_PROFILE.paymentTermsDays * MINUTES_PER_DAY * 60_000 <
        today.getTime(),
  ).length,
);
console.log('Jobs today:', jobs.filter((job) => job.scheduledDay === 0).length);
