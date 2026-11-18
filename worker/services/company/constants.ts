export const COMPANY_PROFILE_SQL = `
  SELECT name, email, phone, website, address, tax_rate_bps, payment_terms_days
  FROM company_profiles WHERE workspace_id = ?1`;

export const UPDATE_COMPANY_PROFILE_SQL = `
  UPDATE company_profiles
  SET name = ?2, email = ?3, phone = ?4, website = ?5, address = ?6, tax_rate_bps = ?7,
    payment_terms_days = ?8
  WHERE workspace_id = ?1`;
