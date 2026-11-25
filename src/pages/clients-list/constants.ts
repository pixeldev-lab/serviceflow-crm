import { CLIENT_TYPES } from '@shared/constants';

import { CLIENT_TYPE_LABELS } from '@/constants';

import type { SortOptionInterface } from './types';

export const CLIENT_TYPE_OPTIONS = CLIENT_TYPES.map((type) => ({
  value: type,
  label: CLIENT_TYPE_LABELS[type],
}));

/** Sorting on mobile, where there are no column headers to click. */
export const SORT_OPTIONS: SortOptionInterface[] = [
  { key: 'name-asc', label: 'Name A–Z', sortBy: 'name', sortOrder: 'asc' },
  { key: 'lifetimeValue-desc', label: 'Highest value', sortBy: 'lifetimeValue', sortOrder: 'desc' },
  { key: 'createdAt-desc', label: 'Newest clients', sortBy: 'createdAt', sortOrder: 'desc' },
];

/** Must match the fields the API searches. */
export const SEARCH_DESCRIPTION = 'Search by name, contact person, email, phone or city';
