import { invoicesListQuerySchema, type InvoicesListQueryType } from '@shared/schemas';
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { SetListParamsType } from '@/hooks';
import { renderPage } from '@/testing';

import { InvoicesTable } from './invoices-table';

const setParams = vi.fn<SetListParamsType<InvoicesListQueryType>>();

describe('InvoicesTable', () => {
  it.each([
    [{}, { sortBy: 'issueDate', sortOrder: 'asc' }],
    [
      { sortBy: 'issueDate', sortOrder: 'asc' },
      { sortBy: 'issueDate', sortOrder: 'desc' },
    ],
    [{ sortBy: 'issueDate' }, { sortBy: 'unpaidFirst', sortOrder: 'desc' }],
  ])('turns the sort %o into %o by the Issued header', async (query, nextSort) => {
    const { user } = renderPage(
      <InvoicesTable
        invoices={[]}
        total={0}
        params={invoicesListQuerySchema.parse(query)}
        setParams={setParams}
        onPageChange={vi.fn()}
        isFetching={false}
        onPayRequest={vi.fn()}
      />,
      { path: '/', url: '/' },
    );

    await user.click(screen.getByRole('columnheader', { name: /^Issued/ }));

    expect(setParams).toHaveBeenLastCalledWith(nextSort);
  });
});
