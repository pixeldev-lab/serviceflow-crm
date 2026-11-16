import { isApiRequestError } from '../client';
import { MAX_QUERY_RETRIES } from './constants';

/** Retry only failures that may succeed on their own: network errors and 5xx. */
export const shouldRetryQuery = (failureCount: number, error: unknown): boolean => {
  if (failureCount >= MAX_QUERY_RETRIES) {
    return false;
  }

  if (!isApiRequestError(error)) {
    return true;
  }

  // Capacity errors last until the daily limits reset; retrying only burns requests.
  if (error.code === 'CAPACITY_EXCEEDED' || error.code === 'RATE_LIMITED') {
    return false;
  }

  return error.code === 'NETWORK_ERROR' || error.status >= 500;
};
