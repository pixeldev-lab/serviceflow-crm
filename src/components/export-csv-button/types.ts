import type { SearchParamsRecordType } from '@shared/helpers';

import type { CsvExportRouteType } from '@/api';

export interface ExportCsvButtonPropsInterface {
  route: CsvExportRouteType;
  /** The list's URL params: the file has every row that matches them, not only the page. */
  params: SearchParamsRecordType;
  /** Nothing to export (the list is empty). */
  isDisabled?: boolean;
  /** Full width (a single action on mobile). */
  isBlock?: boolean;
}
