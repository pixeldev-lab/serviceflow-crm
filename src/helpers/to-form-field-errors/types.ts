import type { FormInstance } from 'antd';

export type FormFieldErrorsType<ValuesType> = Parameters<FormInstance<ValuesType>['setFields']>[0];

/** API field path → form field path. */
export type FieldPathMapType = Partial<Record<string, string>>;
