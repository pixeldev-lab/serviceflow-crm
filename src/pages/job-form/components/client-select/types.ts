export type ClientChangeHandlerType = (clientId: string) => void;

export type NewClientRequestHandlerType = (name: string) => void;

/** `id`, `value` and `onChange` come from `Form.Item`. */
export interface ClientSelectPropsInterface {
  id?: string;
  value?: string;
  onChange?: ClientChangeHandlerType;
  'aria-required'?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  /** Name of the chosen client, shown before search results load. */
  selectedName?: string;
  selectedCity?: string;
  /** "New client" row: opens the dialog with the search text as the name. */
  onNewClient: NewClientRequestHandlerType;
}

/** An option, or a group with `options` (then it has no value). */
export interface ClientOptionInterface {
  value?: string;
  label: string;
  description?: string;
  options?: ClientOptionInterface[];
}

export interface SelectedClientInterface {
  id?: string;
  name?: string;
  city?: string;
}
