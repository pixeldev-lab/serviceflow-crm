import { API_ROUTES } from '@shared/constants';
import type { CompanyInputType } from '@shared/schemas';
import type { CompanyProfileInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchCompany = (signal?: AbortSignal) =>
  apiRequest<CompanyProfileInterface>(API_ROUTES.company, { signal });

export const updateCompany = (input: CompanyInputType) =>
  apiRequest<CompanyProfileInterface>(API_ROUTES.company, { method: 'PUT', body: input });
