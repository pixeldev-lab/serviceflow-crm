import type { API_ROUTES } from '@shared/constants';
import type { SearchParamsRecordType } from '@shared/helpers';

export type CsvExportRouteType = (typeof API_ROUTES)[
  'clientsExport' | 'invoicesExport' | 'jobsExport'];

export interface CsvExportVariablesInterface {
  route: CsvExportRouteType;
  /** The list's URL params; paging is ignored by the API. */
  params: SearchParamsRecordType;
}
