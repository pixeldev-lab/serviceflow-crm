import { useMutation } from '@tanstack/react-query';

import { saveFile } from '@/helpers';

import { exportCsv } from './csv-export-api';

/** Downloads a list as CSV (with the list's filters and sort) and saves the file. */
export const useCsvExportMutation = () =>
  useMutation({
    mutationFn: exportCsv,
    onSuccess: (file) => saveFile(file.blob, file.fileName),
  });
