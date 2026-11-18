import type { FormInstance } from 'antd';

import type { FormFieldErrorsType } from './to-form-field-errors/types';

/**
 * Shows field errors returned after submit (zod or API) and moves focus to the first one,
 * so keyboard and screen-reader users land on what needs fixing.
 */
export const showFormErrors = <ValuesType>(
  form: FormInstance<ValuesType>,
  fields: FormFieldErrorsType<ValuesType>,
) => {
  form.setFields(fields);

  const [firstField] = fields;

  if (firstField) {
    form.scrollToField(firstField.name, { block: 'center', behavior: 'smooth', focus: true });
  }
};
