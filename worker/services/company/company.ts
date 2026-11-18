import type { CompanyInputType } from '@shared/schemas';
import type { CompanyProfileInterface } from '@shared/types';

import { ApiError } from '../../helpers';
import { COMPANY_PROFILE_SQL, UPDATE_COMPANY_PROFILE_SQL } from './constants';
import { toCompanyProfile } from './helpers';
import type { CompanyRowInterface } from './types';

export const getCompanyProfile = async (
  db: D1Database,
  workspaceId: string,
): Promise<CompanyProfileInterface> => {
  const row = await db.prepare(COMPANY_PROFILE_SQL).bind(workspaceId).first<CompanyRowInterface>();

  if (!row) {
    throw new ApiError('NOT_FOUND', 'Company profile not found.');
  }

  return toCompanyProfile(row);
};

/** Tax rate and payment terms apply to invoices created afterwards; existing ones keep theirs. */
export const updateCompanyProfile = async (
  db: D1Database,
  workspaceId: string,
  input: CompanyInputType,
): Promise<CompanyProfileInterface> => {
  const [, selectResult] = await db.batch<unknown>([
    db
      .prepare(UPDATE_COMPANY_PROFILE_SQL)
      .bind(
        workspaceId,
        input.name,
        input.email,
        input.phone,
        input.website,
        input.address,
        input.taxRateBps,
        input.paymentTermsDays,
      ),
    db.prepare(COMPANY_PROFILE_SQL).bind(workspaceId),
  ]);
  const row = selectResult?.results[0] as CompanyRowInterface | undefined;

  if (!row) {
    throw new ApiError('NOT_FOUND', 'Company profile not found.');
  }

  return toCompanyProfile(row);
};
