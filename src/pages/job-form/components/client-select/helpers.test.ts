import type { ClientListItemInterface } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { filterClientOptions, toClientOptions, withNewClientOption } from './helpers';

const CLIENTS = [
  { id: 'cli_1', name: 'Aaron Brennan', primaryCity: 'Austin' },
  { id: 'cli_2', name: 'Oakwood Apartments', primaryCity: null },
] as ClientListItemInterface[];

describe('toClientOptions', () => {
  it('keeps the chosen client first when the page does not include it', () => {
    expect(toClientOptions(CLIENTS, { id: 'cli_9', name: 'Zoe Park', city: 'Leander' })[0]).toEqual(
      {
        value: 'cli_9',
        label: 'Zoe Park',
        description: 'Leander',
      },
    );
    expect(toClientOptions(CLIENTS, { id: 'cli_1', name: 'Aaron Brennan' })).toHaveLength(2);
  });
});

describe('filterClientOptions', () => {
  it('keeps the loaded clients whose name matches', () => {
    const options = toClientOptions(CLIENTS, {});

    expect(filterClientOptions(options, 'OAK').map((option) => option.value)).toEqual(['cli_2']);
    expect(filterClientOptions(options, 'zzyx')).toEqual([]);
  });
});

describe('withNewClientOption', () => {
  const newClient = { value: 'new:client', label: 'New client “Zzyx”' };

  it('adds the row after the matches', () => {
    const options = toClientOptions(CLIENTS, {});

    expect(withNewClientOption(options, 'Zzyx')).toEqual([...options, newClient]);
  });

  it('says that nothing matches', () => {
    expect(withNewClientOption([], 'Zzyx')).toEqual([
      { label: 'No clients match “Zzyx”', options: [newClient] },
    ]);
  });
});
