import { API_ROUTES } from '@shared/constants';
import {
  invoiceCreateInputSchema,
  invoicePaymentInputSchema,
  invoicesListQuerySchema,
  invoiceUpdateInputSchema,
} from '@shared/schemas';

import {
  ApiError,
  buildCsvFileName,
  csvResponse,
  emptyResponse,
  jsonResponse,
  parseJsonBody,
  parseQueryParams,
} from '../../helpers';
import type { RouteType } from '../../router';
import {
  createInvoice,
  deleteInvoice,
  exportInvoicesCsv,
  getInvoiceDetails,
  getInvoicesSummary,
  listInvoices,
  payInvoice,
  sendInvoice,
  undoInvoicePayment,
  updateInvoice,
} from '../../services';

const getInvoiceId = (params: Record<string, string | undefined>): string => {
  if (!params.id) {
    throw new ApiError('NOT_FOUND', 'Invoice not found.');
  }

  return params.id;
};

/** `/api/invoices/summary` and `/api/invoices/export` are listed before `/api/invoices/:id`, the first match wins. */
export const INVOICES_ROUTES: RouteType[] = [
  {
    method: 'GET',
    path: API_ROUTES.invoices,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) =>
      jsonResponse(
        await listInvoices(env.DB, workspace.id, parseQueryParams(url, invoicesListQuerySchema)),
      ),
  },
  {
    method: 'GET',
    path: API_ROUTES.invoicesExport,
    scope: 'workspace',
    handler: async ({ env, url, workspace }) =>
      csvResponse(
        buildCsvFileName('invoices'),
        await exportInvoicesCsv(
          env.DB,
          workspace.id,
          parseQueryParams(url, invoicesListQuerySchema),
        ),
      ),
  },
  {
    method: 'POST',
    path: API_ROUTES.invoices,
    scope: 'workspace',
    handler: async ({ env, request, workspace }) => {
      const { jobId } = await parseJsonBody(request, invoiceCreateInputSchema);

      return jsonResponse(await createInvoice(env.DB, workspace.id, jobId), { status: 201 });
    },
  },
  {
    method: 'GET',
    path: API_ROUTES.invoicesSummary,
    scope: 'workspace',
    handler: async ({ env, workspace }) =>
      jsonResponse(await getInvoicesSummary(env.DB, workspace.id)),
  },
  {
    method: 'GET',
    path: API_ROUTES.invoice,
    scope: 'workspace',
    handler: async ({ env, params, workspace }) =>
      jsonResponse(await getInvoiceDetails(env.DB, workspace.id, getInvoiceId(params))),
  },
  {
    method: 'PUT',
    path: API_ROUTES.invoice,
    scope: 'workspace',
    handler: async ({ env, params, request, workspace }) => {
      const invoiceId = getInvoiceId(params);
      const input = await parseJsonBody(request, invoiceUpdateInputSchema);

      return jsonResponse(await updateInvoice(env.DB, workspace.id, invoiceId, input));
    },
  },
  {
    method: 'DELETE',
    path: API_ROUTES.invoice,
    scope: 'workspace',
    handler: async ({ env, params, workspace }) => {
      await deleteInvoice(env.DB, workspace.id, getInvoiceId(params));

      return emptyResponse();
    },
  },
  {
    method: 'POST',
    path: API_ROUTES.invoiceSend,
    scope: 'workspace',
    handler: async ({ env, params, workspace }) =>
      jsonResponse(await sendInvoice(env.DB, workspace.id, getInvoiceId(params))),
  },
  {
    method: 'POST',
    path: API_ROUTES.invoicePayment,
    scope: 'workspace',
    handler: async ({ env, params, request, workspace }) => {
      const invoiceId = getInvoiceId(params);
      const input = await parseJsonBody(request, invoicePaymentInputSchema);

      return jsonResponse(await payInvoice(env.DB, workspace.id, invoiceId, input));
    },
  },
  {
    method: 'DELETE',
    path: API_ROUTES.invoicePayment,
    scope: 'workspace',
    handler: async ({ env, params, workspace }) =>
      jsonResponse(await undoInvoicePayment(env.DB, workspace.id, getInvoiceId(params))),
  },
];
