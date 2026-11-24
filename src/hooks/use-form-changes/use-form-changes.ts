import { Form } from 'antd';
import { useCallback, useState } from 'react';

import { toComparableInput } from './helpers';
import type { UseFormChangesOptionsInterface } from './types';

/**
 * Whether an edit form would save something else than it was opened with; a value typed back
 * counts as unchanged. Watches the form, because `setFieldValue` does not call `onValuesChange`.
 */
export const useFormChanges = <Values extends object>(
  options: UseFormChangesOptionsInterface<Values>,
): boolean => {
  const { form, savedValues, schema, toInput } = options;
  // Kept from the first render: a refetch changes the record, but not what the form shows.
  const [savedInput] = useState(() =>
    savedValues ? toComparableInput(schema, toInput(savedValues)) : null,
  );

  const selectHasChanges = useCallback(
    (values: Values): boolean =>
      savedInput !== null &&
      // The first call comes before the form has values.
      Object.keys(values).length > 0 &&
      toComparableInput(schema, toInput(values)) !== savedInput,
    [savedInput, schema, toInput],
  );

  // `preserve`: fields that are not rendered are sent too.
  return Form.useWatch<Values, boolean>(selectHasChanges, { form, preserve: true });
};
