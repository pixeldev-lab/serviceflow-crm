import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import { useCsvExportMutation } from '@/api';
import { useToast } from '@/hooks';

import type { ExportCsvButtonPropsInterface } from './types';

/** "Export CSV" page action of a list: downloads the rows that match the list's filters. */
export const ExportCsvButton = (props: ExportCsvButtonPropsInterface) => {
  const { route, params, isDisabled = false, isBlock = false } = props;
  const exportMutation = useCsvExportMutation();
  const toast = useToast();

  const handleExport = () => {
    exportMutation.mutate({ route, params }, { onError: (error) => toast.error(error) });
  };

  return (
    <Button
      icon={<DownloadOutlined />}
      loading={exportMutation.isPending}
      disabled={isDisabled}
      block={isBlock}
      onClick={handleExport}
    >
      Export CSV
    </Button>
  );
};
