import { templateDateSql, templateDateTimeSql } from './template-dates';

/** Payment terms are calendar days: the template keeps them as the gap to the issue day. */
const DUE_DATE_SQL = `date(${templateDateSql('issue_day')}, (due_day - issue_day) || ' days')`;

/**
 * Statements that copy the template into a workspace.
 * ?1 = workspace id, ?2 = today's date (YYYY-MM-DD, UTC) that template offsets are relative to.
 */
export const CLONE_TEMPLATE_STATEMENTS = [
  `INSERT INTO company_profiles
     (workspace_id, name, email, phone, website, address, tax_rate_bps, payment_terms_days)
   SELECT ?1, name, email, phone, website, address, tax_rate_bps, payment_terms_days
   FROM tpl_company_profile`,

  `INSERT INTO crews (workspace_id, id, name, color)
   SELECT ?1, id, name, color FROM tpl_crews`,

  `INSERT INTO crew_members (workspace_id, id, crew_id, name, role, email, phone, skills, color)
   SELECT ?1, id, crew_id, name, role, email, phone, skills, color FROM tpl_crew_members`,

  `INSERT INTO services
     (workspace_id, id, name, category, description, unit, unit_price_cents, duration_minutes,
      image, is_active)
   SELECT ?1, id, name, category, description, unit, unit_price_cents, duration_minutes,
     image, is_active
   FROM tpl_services`,

  `INSERT INTO clients
     (workspace_id, id, name, type, contact_name, email, phone, tags, notes, created_at)
   SELECT ?1, id, name, type, contact_name, email, phone, tags, notes, ${templateDateTimeSql('created_minute')}
   FROM tpl_clients`,

  `INSERT INTO properties
     (workspace_id, id, client_id, label, street, city, state, zip, area_sqft, photo)
   SELECT ?1, id, client_id, label, street, city, state, zip, area_sqft, photo
   FROM tpl_properties`,

  `INSERT INTO jobs
     (workspace_id, id, number, client_id, property_id, crew_id, title, scheduled_date,
      start_time, duration_minutes, status, priority, line_items, total_cents, notes, photos,
      status_history, created_at, updated_at)
   SELECT ?1, t.id, t.number, t.client_id, t.property_id, t.crew_id, t.title,
     ${templateDateSql('t.scheduled_day')}, t.start_time, t.duration_minutes, t.status, t.priority,
     t.line_items, t.total_cents, t.notes, t.photos,
     (SELECT json_group_array(json_object(
        'status', entry.value ->> 'status',
        'at', ${templateDateTimeSql("(entry.value ->> 'minute')")}))
      FROM json_each(t.status_history) AS entry),
     ${templateDateTimeSql('t.created_minute')}, ${templateDateTimeSql('t.updated_minute')}
   FROM tpl_jobs AS t`,

  `INSERT INTO invoices
     (workspace_id, id, number, job_id, client_id, issue_date, due_date, line_items,
      subtotal_cents, tax_cents, total_cents, status, sent_at, paid_at, created_at)
   SELECT ?1, id, number, job_id, client_id, ${templateDateSql('issue_day')},
     ${DUE_DATE_SQL},
     line_items, subtotal_cents, tax_cents, total_cents, status,
     ${templateDateTimeSql('sent_minute')},
     ${templateDateTimeSql('paid_minute')},
     ${templateDateTimeSql('created_minute')}
   FROM tpl_invoices`,

  `INSERT INTO activities (workspace_id, id, type, entity_type, entity_id, message, created_at)
   SELECT ?1, id, type, entity_type, entity_id, message, ${templateDateTimeSql('created_minute')}
   FROM tpl_activities`,
];

/** Child tables first, so deletes never trip foreign keys. */
export const WORKSPACE_DATA_TABLES = [
  'activities',
  'invoices',
  'jobs',
  'properties',
  'clients',
  'services',
  'crew_members',
  'crews',
  'company_profiles',
];
