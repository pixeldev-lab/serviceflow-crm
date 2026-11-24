import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FilterSheet } from './filter-sheet';

const renderSheet = (count: number | null, isLoading = false) => {
  const getSheet = (resultCount: number | null, isCountLoading: boolean) => (
    <FilterSheet
      open
      onClose={() => undefined}
      onReset={() => undefined}
      resultCount={resultCount}
      isCountLoading={isCountLoading}
      hasActiveFilters
    >
      Fields
    </FilterSheet>
  );
  const { rerender } = render(getSheet(count, isLoading));

  return (nextCount: number | null, isNextLoading = false) => {
    rerender(getSheet(nextCount, isNextLoading));
  };
};

const getShowButton = () => screen.getByRole('button', { name: /^Show/ });

describe('FilterSheet results button', () => {
  it('keeps the last number until the next one comes', () => {
    const update = renderSheet(180);
    expect(getShowButton()).toHaveAccessibleName('Show results 180');

    update(null, true);
    expect(getShowButton()).toHaveAccessibleName('Show results 180');

    update(1);
    expect(getShowButton()).toHaveAccessibleName('Show results 1');

    update(null, true);
    update(0);
    expect(getShowButton()).toHaveAccessibleName('Show results 0');
  });

  it('shows no number before the first answer and after an error', () => {
    const update = renderSheet(null, true);
    expect(getShowButton()).toHaveAccessibleName('Show results');

    update(54);
    expect(getShowButton()).toHaveAccessibleName('Show results 54');

    update(null);
    expect(getShowButton()).toHaveAccessibleName('Show results');

    // The number from before the error is not brought back.
    update(null, true);
    expect(getShowButton()).toHaveAccessibleName('Show results');
  });
});
