import { FileAddOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useNavigate } from 'react-router';

import { useCreateInvoiceMutation, useIsJobStatusChanging } from '@/api';
import { useToast } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import type { CreateInvoiceButtonPropsInterface } from './types';

/**
 * Creates a draft invoice from the completed job and opens it. Waits while the job's status is
 * being saved: right after "Complete job" the server may not have completed it yet.
 */
export const CreateInvoiceButton = (props: CreateInvoiceButtonPropsInterface) => {
  const { jobId, linkState, type = 'primary', isBlock = false } = props;
  const navigate = useNavigate();
  const toast = useToast();
  const { mutateAsync, isPending } = useCreateInvoiceMutation();
  const isStatusSaving = useIsJobStatusChanging(jobId);

  const handleClick = () => {
    // Not per-call `mutate` callbacks: they are dropped when this button unmounts, and it does
    // as soon as the job reloads with its new invoice, sometimes before this answer arrives.
    mutateAsync(jobId).then(
      (details) => {
        toast.success(`${details.invoice.number} created as a draft.`);
        void navigate(buildPath.invoiceDetails(details.invoice.id), { state: linkState });
      },
      (error: unknown) => {
        toast.error(error);
      },
    );
  };

  return (
    <Button
      type={type}
      icon={<FileAddOutlined />}
      onClick={handleClick}
      loading={isPending || isStatusSaving}
      disabled={isStatusSaving}
      block={isBlock}
    >
      Create invoice
    </Button>
  );
};
