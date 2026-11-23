import type { ClientDetailsInterface } from '@shared/types';
import type { FormInstance } from 'antd';

import type { ClientFormValuesInterface } from '@/types';

export type ClientSavedHandlerType = (saved: ClientDetailsInterface) => void;

export interface UseSubmitClientOptionsInterface {
  form: FormInstance<ClientFormValuesInterface>;
  /** Present when editing an existing client. */
  clientId?: string;
  onSaved: ClientSavedHandlerType;
}
