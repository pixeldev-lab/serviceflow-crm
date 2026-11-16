import { isApiRequestError } from '@/api';

const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';

/** Short message for toasts: the server message when available. */
export const getErrorMessage = (error: unknown): string =>
  isApiRequestError(error) ? error.message : FALLBACK_MESSAGE;
