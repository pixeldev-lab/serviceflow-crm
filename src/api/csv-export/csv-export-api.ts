import { apiDownload } from '../client';
import type { CsvExportVariablesInterface } from './types';

export const exportCsv = (variables: CsvExportVariablesInterface) =>
  apiDownload(variables.route, { query: variables.params });
