import type { NewClientRequestHandlerType } from '../client-select';

export interface ClientPropertyFieldsPropsInterface {
  /** Name of the saved client, shown before search results load. */
  initialClientName?: string;
  onNewClient: NewClientRequestHandlerType;
}
