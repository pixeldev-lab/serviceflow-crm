import { clientInputSchema } from '@shared/schemas';

import { isApiRequestError, useSaveClientMutation } from '@/api';
import { showFormErrors, toFormFieldErrors, toZodFieldErrors } from '@/helpers';
import type { ClientFormValuesInterface } from '@/types';

import { useToast } from '../use-toast';
import type { UseSubmitClientOptionsInterface } from './types';

/** Validates and saves a client form: the client page and the dialog of the job form. */
export const useSubmitClient = (options: UseSubmitClientOptionsInterface) => {
  const { form, clientId, onSaved } = options;
  const toast = useToast();
  const saveMutation = useSaveClientMutation();

  const submit = async () => {
    // onFinish only passes fields that are rendered; hidden ones (contact person for
    // residential clients) must still be sent, so read every value from the store.
    const values = form.getFieldsValue(true);
    const parsed = clientInputSchema.safeParse(values);

    if (!parsed.success) {
      showFormErrors(form, toZodFieldErrors<ClientFormValuesInterface>(parsed.error));
      // Never fail silently, even if the invalid field is not on screen.
      toast.error('Please fix the highlighted fields.');

      return;
    }

    try {
      const saved = await saveMutation.mutateAsync({ clientId, input: parsed.data });

      toast.success(clientId ? 'Client updated.' : 'Client created.');
      onSaved(saved);
    } catch (error) {
      if (isApiRequestError(error) && error.fields.length > 0) {
        const listErrors = error.fields.filter((field) => field.path === 'properties');

        showFormErrors(
          form,
          toFormFieldErrors<ClientFormValuesInterface>(
            error.fields.filter((field) => field.path !== 'properties'),
          ),
        );
        toast.error(listErrors[0]?.message ?? 'Please fix the highlighted fields.');

        return;
      }

      toast.error(error);
    }
  };

  return { submit, isSaving: saveMutation.isPending };
};
