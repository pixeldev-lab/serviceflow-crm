import type { ApiErrorFieldInterface } from '@shared/types';
import type { z } from 'zod';

import type { FieldPathMapType, FormFieldErrorsType } from './types';

/** "lineItems.0.quantity" → ['lineItems', 0, 'quantity']. */
const toFieldName = (path: string): (string | number)[] =>
  path.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part));

/**
 * API field errors in the shape Form.setFields expects. `pathMap` renames API fields that the
 * form edits under another name (e.g. `unitPriceCents` typed as `unitPrice` in dollars).
 */
export const toFormFieldErrors = <ValuesType>(
  errors: ApiErrorFieldInterface[],
  pathMap: FieldPathMapType = {},
): FormFieldErrorsType<ValuesType> =>
  errors.map((error) => ({
    // Paths are dynamic strings (zod issues, API errors), so they cannot match the typed paths.
    name: toFieldName(
      pathMap[error.path] ?? error.path,
    ) as FormFieldErrorsType<ValuesType>[number]['name'],
    errors: [error.message],
  }));

/** Zod issues → the same field errors. */
export const toZodFieldErrors = <ValuesType>(
  error: z.ZodError,
  pathMap: FieldPathMapType = {},
): FormFieldErrorsType<ValuesType> =>
  toFormFieldErrors<ValuesType>(
    error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    pathMap,
  );
