export const SERVICE_SELECT_SQL = `
  SELECT id, name, category, description, unit, unit_price_cents, duration_minutes, image,
    is_active
  FROM services`;

export const LIST_SERVICES_SQL = `${SERVICE_SELECT_SQL}
  WHERE workspace_id = ?1 AND (?2 = 1 OR is_active = 1)
  ORDER BY category, name`;

export const GET_SERVICE_SQL = `${SERVICE_SELECT_SQL} WHERE workspace_id = ?1 AND id = ?2`;

/** Another service with the same name (case-insensitive); ?3 is the service being edited. */
export const SERVICE_NAME_TAKEN_SQL = `
  SELECT id FROM services
  WHERE workspace_id = ?1 AND LOWER(name) = LOWER(?2) AND id <> ?3
  LIMIT 1`;

export const INSERT_SERVICE_SQL = `
  INSERT INTO services (workspace_id, id, name, category, description, unit, unit_price_cents,
    duration_minutes, image, is_active)
  VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, NULL, ?9)`;

/** The cover image is kept; prices already on jobs are not touched. */
export const UPDATE_SERVICE_SQL = `
  UPDATE services
  SET name = ?3, category = ?4, description = ?5, unit = ?6, unit_price_cents = ?7,
    duration_minutes = ?8, is_active = ?9
  WHERE workspace_id = ?1 AND id = ?2`;
