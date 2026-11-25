import type { ClientListItemInterface } from '@shared/types';

import { NEW_CLIENT_VALUE } from './constants';
import type { ClientOptionInterface, SelectedClientInterface } from './types';

export const toClientOptions = (
  clients: ClientListItemInterface[],
  selected: SelectedClientInterface,
): ClientOptionInterface[] => {
  const options: ClientOptionInterface[] = clients.map((client) => ({
    value: client.id,
    label: client.name,
    description: client.primaryCity ?? '',
  }));

  // Keep the chosen client in the list even when the search no longer returns it.
  if (selected.id && selected.name && !options.some((option) => option.value === selected.id)) {
    options.unshift({
      value: selected.id,
      label: selected.name,
      description: selected.city ?? '',
    });
  }

  return options;
};

/** While the search runs, only the loaded clients that match: Enter must not pick another one. */
export const filterClientOptions = (
  options: ClientOptionInterface[],
  search: string,
): ClientOptionInterface[] =>
  options.filter((option) => option.label.toLowerCase().includes(search.toLowerCase()));

/** Results of a finished search with the "New client" row at the end. */
export const withNewClientOption = (
  options: ClientOptionInterface[],
  search: string,
): ClientOptionInterface[] => {
  const newClient: ClientOptionInterface = {
    value: NEW_CLIENT_VALUE,
    label: `New client “${search}”`,
  };

  return options.length > 0
    ? [...options, newClient]
    : [{ label: `No clients match “${search}”`, options: [newClient] }];
};
