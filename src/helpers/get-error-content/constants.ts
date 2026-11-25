import { WORKSPACE_TTL_HOURS } from '@shared/constants';

import type { ApiRequestErrorCodeType } from '@/api';

import type { ErrorContentInterface } from './types';

export const DEFAULT_ERROR_CONTENT: ErrorContentInterface = {
  title: 'Something went wrong',
  description: 'We could not load this data. Please try again.',
  tone: 'error',
};

export const ERROR_CONTENT_BY_CODE: Partial<
  Record<ApiRequestErrorCodeType, ErrorContentInterface>
> = {
  NETWORK_ERROR: {
    title: 'Connection problem',
    description: 'Could not reach the server. Check your connection and try again.',
    tone: 'warning',
  },
  CAPACITY_EXCEEDED: {
    title: 'The demo is at capacity',
    description:
      'Lots of visitors today — the free hosting limits are used up. Please come back later; they reset daily at 00:00 UTC.',
    tone: 'warning',
  },
  RATE_LIMITED: {
    title: 'Too many requests',
    description: 'Please wait a little and try again.',
    tone: 'warning',
  },
  WORKSPACE_EXPIRED: {
    title: 'Your demo data has expired',
    description: `Demo data is kept for ${WORKSPACE_TTL_HOURS} hours. Start again with fresh clients, jobs and invoices.`,
    tone: 'info',
  },
  NOT_FOUND: {
    title: 'Not found',
    description: 'This item does not exist or has been removed.',
    tone: 'error',
  },
};
