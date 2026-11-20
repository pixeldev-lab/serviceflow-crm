/**
 * Statements that copy the template into a workspace.
 * ?1 = workspace id, ?2 = today's date (YYYY-MM-DD, UTC) that template offsets are relative to.
 */
const AT = (minuteColumn: string) =>
  `strftime('%Y-%m-%dT%H:%M:%SZ', ?2, ${minuteColumn} || ' minutes')`;

const ON_DAY = (dayColumn: string) => `date(?2, ${dayColumn} || ' days')`;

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
   SELECT ?1, id, name, type, contact_name, email, phone, tags, notes, ${AT('created_minute')}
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
     ${ON_DAY('t.scheduled_day')}, t.start_time, t.duration_minutes, t.status, t.priority,
     t.line_items, t.total_cents, t.notes, t.photos,
     (SELECT json_group_array(json_object(
        'status', entry.value ->> 'status',
        'at', ${AT("(entry.value ->> 'minute')")}))
      FROM json_each(t.status_history) AS entry),
     ${AT('t.created_minute')}, ${AT('t.updated_minute')}
   FROM tpl_jobs AS t`,

  `INSERT INTO invoices
     (workspace_id, id, number, job_id, client_id, issue_date, due_date, line_items,
      subtotal_cents, tax_cents, total_cents, status, sent_at, paid_at, created_at)
   SELECT ?1, id, number, job_id, client_id, ${ON_DAY('issue_day')}, ${ON_DAY('due_day')},
     line_items, subtotal_cents, tax_cents, total_cents, status,
     CASE WHEN sent_minute IS NULL THEN NULL ELSE ${AT('sent_minute')} END,
     CASE WHEN paid_minute IS NULL THEN NULL ELSE ${AT('paid_minute')} END,
     ${AT('created_minute')}
   FROM tpl_invoices`,

  `INSERT INTO activities (workspace_id, id, type, entity_type, entity_id, message, created_at)
   SELECT ?1, id, type, entity_type, entity_id, message, ${AT('created_minute')}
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
