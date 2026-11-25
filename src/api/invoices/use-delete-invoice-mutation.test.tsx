import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiErrorResponse, createInvoiceDetails, createTestQueryClient, stubApi } from '@/testing';

import { invoicesQueryKeys } from './query-keys';
import { useDeleteInvoiceMutation } from './use-delete-invoice-mutation';
import { useInvoiceQuery } from './use-invoice-query';

const INVOICE_ID = 'inv_2142';

interface WrapperPropsInterface {
  children: ReactNode;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useDeleteInvoiceMutation', () => {
  it('keeps the open page as it is and drops the invoice when the page is left', async () => {
    let isDeleted = false;
    const api = stubApi({
      'GET /api/invoices/:id': () =>
        isDeleted
          ? apiErrorResponse(404, 'NOT_FOUND', 'Invoice not found.')
          : Response.json(createInvoiceDetails()),
      'DELETE /api/invoices/:id': () => {
        isDeleted = true;

        return new Response(null, { status: 204 });
      },
    });
    const queryClient = createTestQueryClient();
    const { result, rerender, unmount } = renderHook(
      () => ({ query: useInvoiceQuery(INVOICE_ID), deletion: useDeleteInvoiceMutation() }),
      {
        wrapper: (props: WrapperPropsInterface) => (
          <QueryClientProvider client={queryClient}>{props.children}</QueryClientProvider>
        ),
      },
    );
    await waitFor(() => expect(result.current.query.isSuccess).toBe(true));

    await act(() => result.current.deletion.mutateAsync(INVOICE_ID));
    rerender();

    expect(result.current.query.isSuccess).toBe(true);
    expect(api.find('GET', `/api/invoices/${INVOICE_ID}`)).toHaveLength(1);

    unmount();

    expect(
      queryClient.getQueryCache().find({ queryKey: invoicesQueryKeys.detail(INVOICE_ID) }),
    ).toBeUndefined();
  });
});
