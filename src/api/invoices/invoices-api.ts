import { API_ROUTES } from '@shared/constants';
import type {
  InvoicePaymentInputType,
  InvoicesListQueryType,
  InvoiceUpdateInputType,
} from '@shared/schemas';
import type {
  InvoiceDetailsInterface,
  InvoiceListItemInterface,
  InvoicesSummaryInterface,
  PaginatedResponseInterface,
} from '@shared/types';

import { apiRequest } from '../client';

export const fetchInvoices = (params: InvoicesListQueryType, signal?: AbortSignal) =>
  apiRequest<PaginatedResponseInterface<InvoiceListItemInterface>>(API_ROUTES.invoices, {
    query: params,
    signal,
  });

export const fetchInvoicesSummary = (signal?: AbortSignal) =>
  apiRequest<InvoicesSummaryInterface>(API_ROUTES.invoicesSummary, { signal });

export const fetchInvoice = (invoiceId: string, signal?: AbortSignal) =>
  apiRequest<InvoiceDetailsInterface>(API_ROUTES.invoice, {
    pathParams: { id: invoiceId },
    signal,
  });

export const createInvoice = (jobId: string) =>
  apiRequest<InvoiceDetailsInterface>(API_ROUTES.invoices, { method: 'POST', body: { jobId } });

export const sendInvoice = (invoiceId: string) =>
  apiRequest<InvoiceDetailsInterface>(API_ROUTES.invoiceSend, {
    method: 'POST',
    pathParams: { id: invoiceId },
  });

export const payInvoice = (invoiceId: string, input: InvoicePaymentInputType) =>
  apiRequest<InvoiceDetailsInterface>(API_ROUTES.invoicePayment, {
    method: 'POST',
    pathParams: { id: invoiceId },
    body: input,
  });

export const undoInvoicePayment = (invoiceId: string) =>
  apiRequest<InvoiceDetailsInterface>(API_ROUTES.invoicePayment, {
    method: 'DELETE',
    pathParams: { id: invoiceId },
  });

export const updateInvoice = (invoiceId: string, input: InvoiceUpdateInputType) =>
  apiRequest<InvoiceDetailsInterface>(API_ROUTES.invoice, {
    method: 'PUT',
    pathParams: { id: invoiceId },
    body: input,
  });

export const deleteInvoice = (invoiceId: string) =>
  apiRequest<undefined>(API_ROUTES.invoice, { method: 'DELETE', pathParams: { id: invoiceId } });
