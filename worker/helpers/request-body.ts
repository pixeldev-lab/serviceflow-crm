import type { z } from 'zod';

import { MAX_BODY_BYTES } from '../constants';
import { ApiError } from './api-error';

/** Reads a JSON body with a size limit and validates it with a zod schema. */
export const parseJsonBody = async <Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
): Promise<z.infer<Schema>> => {
  const declaredLength = Number(request.headers.get('Content-Length') ?? 0);

  if (declaredLength > MAX_BODY_BYTES) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'Request body is too large.');
  }

  const text = await request.text();

  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'Request body is too large.');
  }

  let data: unknown;

  try {
    data = JSON.parse(text);
  } catch {
    throw new ApiError('BAD_REQUEST', 'Request body must be valid JSON.');
  }

  const result = schema.safeParse(data);

  if (!result.success) {
    throw new ApiError(
      'VALIDATION_ERROR',
      'Some fields are invalid.',
      result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    );
  }

  return result.data;
};
