import type { FormInstance } from 'antd';

export type FormFieldErrorsType<ValuesType> = Parameters<FormInstance<ValuesType>['setFields']>[0];
