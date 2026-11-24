import type { FormInstance } from 'antd';
import type { z } from 'zod';

export type ToInputType<Values> = (values: Values) => unknown;

export interface UseFormChangesOptionsInterface<Values extends object> {
  form: FormInstance<Values>;
  /** What an edit form opens with; `undefined` for a new record, which never has changes. */
  savedValues: Values | undefined;
  /** Input schema of the request. */
  schema: z.ZodType;
  /** Form values → request input before the schema; keep it outside the component. */
  toInput: ToInputType<Values>;
}
