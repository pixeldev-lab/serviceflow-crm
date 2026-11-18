import { FileAddOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useNavigate } from 'react-router';

import { useCreateInvoiceMutation } from '@/api';
import { useToast } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import type { CreateInvoiceButtonPropsInterface } from './types';

/** Creates a draft invoice from the completed job and opens it. */
export const CreateInvoiceButton = (props: CreateInvoiceButtonPropsInterface) => {
  const { jobId, linkState, type = 'primary', isBlock = false } = props;
  const navigate = useNavigate();
  const toast = useToast();
  const { mutate, isPending } = useCreateInvoiceMutation();

  const handleClick = () => {
    mutate(jobId, {
      onSuccess: (details) => {
        toast.success(`${details.invoice.number} created as a draft.`);
        void navigate(buildPath.invoiceDetails(details.invoice.id), { state: linkState });
      },
      onError: (error) => {
        toast.error(error);
      },
    });
  };

  return (
    <Button
      type={type}
      icon={<FileAddOutlined />}
      onClick={handleClick}
      loading={isPending}
      block={isBlock}
    >
      Create invoice
    </Button>
  );
};
