import type { ApiErrorFieldInterface } from '@shared/types';
import type { z } from 'zod';

import type { FormFieldErrorsType } from './types';

/** "lineItems.0.quantity" → ['lineItems', 0, 'quantity']. */
const toFieldName = (path: string): (string | number)[] =>
  path.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part));

/** API field errors in the shape Form.setFields expects. */
export const toFormFieldErrors = <ValuesType>(
  errors: ApiErrorFieldInterface[],
): FormFieldErrorsType<ValuesType> =>
  errors.map((error) => ({
    // Paths are dynamic strings (zod issues, API errors), so they cannot match the typed paths.
    name: toFieldName(error.path) as FormFieldErrorsType<ValuesType>[number]['name'],
    errors: [error.message],
  }));

/** Zod issues → the same field errors. */
export const toZodFieldErrors = <ValuesType>(error: z.ZodError): FormFieldErrorsType<ValuesType> =>
  toFormFieldErrors<ValuesType>(
    error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
  );
