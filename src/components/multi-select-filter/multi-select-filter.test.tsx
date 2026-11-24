import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MultiSelectFilter } from './multi-select-filter';

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
];

describe('MultiSelectFilter', () => {
  it('shows the first chosen item and the number of the rest', () => {
    render(<MultiSelectFilter value={['a', 'b', 'c']} options={OPTIONS} aria-label="Letters" />);

    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
    expect(screen.queryByText('Beta')).not.toBeInTheDocument();
  });

  it('shows no counter for a single item', () => {
    render(<MultiSelectFilter value={['b']} options={OPTIONS} aria-label="Letters" />);

    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });
});
