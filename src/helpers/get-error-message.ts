import { isApiRequestError } from '@/api';

const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';

/** Short message for toasts: a ready message, the server message, or a generic one. */
export const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') {
    return error;
  }

  return isApiRequestError(error) ? error.message : FALLBACK_MESSAGE;
};
