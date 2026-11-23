import { invoicesListQuerySchema, type InvoicesListQueryType } from '@shared/schemas';
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { SetListParamsType } from '@/hooks';
import { renderPage } from '@/testing';

import { InvoicesTable } from './invoices-table';

const setParams = vi.fn<SetListParamsType<InvoicesListQueryType>>();

describe('InvoicesTable', () => {
  // The default sort: clearing it would bring the same order back.
  it.each([
    ['desc', 'asc'],
    ['asc', 'desc'],
  ])('turns the issue date from %s to %s', async (sortOrder, nextOrder) => {
    const { user } = renderPage(
      <InvoicesTable
        invoices={[]}
        total={0}
        params={invoicesListQuerySchema.parse({ sortOrder })}
        setParams={setParams}
        onPageChange={vi.fn()}
        isFetching={false}
      />,
      { path: '/', url: '/' },
    );

    await user.click(screen.getByRole('columnheader', { name: /^Issued/ }));

    expect(setParams).toHaveBeenLastCalledWith({ sortBy: 'issueDate', sortOrder: nextOrder });
  });
});
