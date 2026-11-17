import type { ClientListItemInterface } from '@shared/types';

export const toClientOptions = (
  clients: ClientListItemInterface[],
  selected: { id?: string; name?: string },
) => {
  const options = clients.map((client) => ({
    value: client.id,
    label: client.name,
    description: client.primaryCity ?? '',
  }));

  // Keep the chosen client in the list even when the search no longer returns it.
  if (selected.id && selected.name && !options.some((option) => option.value === selected.id)) {
    options.unshift({ value: selected.id, label: selected.name, description: '' });
  }

  return options;
};
