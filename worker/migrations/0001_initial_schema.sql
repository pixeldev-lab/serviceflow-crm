-- ServiceFlow schema.
--
-- Template tables (tpl_*) hold the demo data. Their dates are stored as offsets from
-- "today at 00:00 UTC": *_day columns are day offsets, *_minute columns are minute offsets.
-- Workspace tables hold one private copy of the template per visitor, scoped by workspace_id.
-- Money is stored in cents. JSON columns hold small nested lists (line items, photos, history).

-- ---------------------------------------------------------------------------
-- Workspaces and rate limits
-- ---------------------------------------------------------------------------

CREATE TABLE workspaces (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
);

CREATE INDEX idx_workspaces_last_seen_at ON workspaces (last_seen_at);

-- Fixed-window counters, e.g. workspace creations per IP per hour.
CREATE TABLE rate_limits (
  key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL
);

-- ---------------------------------------------------------------------------
-- Template tables
-- ---------------------------------------------------------------------------

CREATE TABLE tpl_company_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  website TEXT NOT NULL,
  address TEXT NOT NULL,
  tax_rate_bps INTEGER NOT NULL,
  payment_terms_days INTEGER NOT NULL
);

CREATE TABLE tpl_crews (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL
);

CREATE TABLE tpl_crew_members (
  id TEXT PRIMARY KEY,
  crew_id TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  skills TEXT NOT NULL,
  color TEXT NOT NULL
);

CREATE TABLE tpl_services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  unit TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  image TEXT,
  is_active INTEGER NOT NULL
);

CREATE TABLE tpl_clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  tags TEXT NOT NULL,
  notes TEXT NOT NULL,
  created_minute INTEGER NOT NULL
);

CREATE TABLE tpl_properties (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  label TEXT NOT NULL,
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip TEXT NOT NULL,
  area_sqft INTEGER NOT NULL,
  photo TEXT
);

-- status_history: [{ "status": "...", "minute": <offset> }]
CREATE TABLE tpl_jobs (
  id TEXT PRIMARY KEY,
  number INTEGER NOT NULL,
  client_id TEXT NOT NULL,
  property_id TEXT NOT NULL,
  crew_id TEXT,
  title TEXT NOT NULL,
  scheduled_day INTEGER NOT NULL,
  start_time TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  status TEXT NOT NULL,
  priority TEXT NOT NULL,
  line_items TEXT NOT NULL,
  total_cents INTEGER NOT NULL,
  notes TEXT NOT NULL,
  photos TEXT NOT NULL,
  status_history TEXT NOT NULL,
  created_minute INTEGER NOT NULL,
  updated_minute INTEGER NOT NULL
);

CREATE TABLE tpl_invoices (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL,
  job_id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  issue_day INTEGER NOT NULL,
  due_day INTEGER NOT NULL,
  line_items TEXT NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  tax_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  status TEXT NOT NULL,
  paid_minute INTEGER,
  created_minute INTEGER NOT NULL
);

CREATE TABLE tpl_activities (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  message TEXT NOT NULL,
  created_minute INTEGER NOT NULL
);

-- ---------------------------------------------------------------------------
-- Workspace tables
-- ---------------------------------------------------------------------------

CREATE TABLE company_profiles (
  workspace_id TEXT PRIMARY KEY REFERENCES workspaces (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  website TEXT NOT NULL,
  address TEXT NOT NULL,
  tax_rate_bps INTEGER NOT NULL,
  payment_terms_days INTEGER NOT NULL
);

CREATE TABLE crews (
  workspace_id TEXT NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  PRIMARY KEY (workspace_id, id)
);

CREATE TABLE crew_members (
  workspace_id TEXT NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  crew_id TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  skills TEXT NOT NULL,
  color TEXT NOT NULL,
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id, crew_id) REFERENCES crews (workspace_id, id)
);

CREATE TABLE services (
  workspace_id TEXT NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('lawn_care', 'planting', 'irrigation', 'tree_care', 'seasonal', 'hardscape')
  ),
  description TEXT NOT NULL,
  unit TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  image TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (workspace_id, id)
);

CREATE TABLE clients (
  workspace_id TEXT NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('residential', 'commercial')),
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, id)
);

CREATE TABLE properties (
  workspace_id TEXT NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  label TEXT NOT NULL,
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip TEXT NOT NULL,
  area_sqft INTEGER NOT NULL,
  photo TEXT,
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id, client_id) REFERENCES clients (workspace_id, id)
);

-- status_history: [{ "status": "...", "at": "<ISO datetime>" }]
CREATE TABLE jobs (
  workspace_id TEXT NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  number INTEGER NOT NULL,
  client_id TEXT NOT NULL,
  property_id TEXT NOT NULL,
  crew_id TEXT,
  title TEXT NOT NULL,
  scheduled_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  status TEXT NOT NULL CHECK (
    status IN ('new', 'scheduled', 'in_progress', 'completed', 'cancelled')
  ),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  line_items TEXT NOT NULL DEFAULT '[]',
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  notes TEXT NOT NULL DEFAULT '',
  photos TEXT NOT NULL DEFAULT '{"before":[],"after":[]}',
  status_history TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id, client_id) REFERENCES clients (workspace_id, id),
  FOREIGN KEY (workspace_id, property_id) REFERENCES properties (workspace_id, id),
  FOREIGN KEY (workspace_id, crew_id) REFERENCES crews (workspace_id, id)
);

CREATE INDEX idx_jobs_scheduled_date ON jobs (workspace_id, scheduled_date);

CREATE TABLE invoices (
  workspace_id TEXT NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  number TEXT NOT NULL,
  job_id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  issue_date TEXT NOT NULL,
  due_date TEXT NOT NULL,
  line_items TEXT NOT NULL DEFAULT '[]',
  subtotal_cents INTEGER NOT NULL CHECK (subtotal_cents >= 0),
  tax_cents INTEGER NOT NULL CHECK (tax_cents >= 0),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  status TEXT NOT NULL CHECK (status IN ('draft', 'sent', 'paid')),
  paid_at TEXT,
  created_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id, job_id) REFERENCES jobs (workspace_id, id),
  FOREIGN KEY (workspace_id, client_id) REFERENCES clients (workspace_id, id)
);

CREATE TABLE activities (
  workspace_id TEXT NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, id)
);
