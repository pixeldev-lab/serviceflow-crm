import { API_ROUTES } from '@shared/constants';
import { companyInputSchema } from '@shared/schemas';

import { jsonResponse, parseJsonBody } from '../../helpers';
import type { RouteType } from '../../router';
import { getCompanyProfile, updateCompanyProfile } from '../../services';

export const COMPANY_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.company,
    scope: 'workspace',
    handler: async ({ env, workspace }) =>
      jsonResponse(await getCompanyProfile(env.DB, workspace.id)),
  },
  {
    method: 'PUT',
    path: API_ROUTES.company,
    scope: 'workspace',
    handler: async ({ env, request, workspace }) => {
      const input = await parseJsonBody(request, companyInputSchema);

      return jsonResponse(await updateCompanyProfile(env.DB, workspace.id, input));
    },
  },
];
