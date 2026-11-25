import { DeleteOutlined } from '@ant-design/icons';
import { App, Button } from 'antd';
import { useNavigate } from 'react-router';

import { useDeleteInvoiceMutation } from '@/api';
import { useToast } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';
import type { DeleteDraftButtonPropsInterface } from './types';

/** Asks first, deletes the draft and opens its job, which can then be invoiced again. */
export const DeleteDraftButton = (props: DeleteDraftButtonPropsInterface) => {
  const { details, backLink } = props;
  const { invoice, job } = details;
  const { modal } = App.useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const { mutateAsync } = useDeleteInvoiceMutation();

  const openJob = async () => {
    const jobPath = buildPath.jobDetails(job.id);
    // Opened from its job → that job with its own origin; otherwise the job gets the invoice's
    // origin, so its back link leads where the invoice was opened from.
    const isOpenedFromJob = backLink.path === jobPath;

    // Replace: neither Back nor Forward may land on the deleted invoice.
    await navigate(jobPath, {
      state: isOpenedFromJob ? backLink.state : backLink.routeState,
      replace: true,
    });

    if (isOpenedFromJob) {
      // The previous entry is the same job: without this, the first Back seems to do nothing.
      await navigate(-1);
    }
  };

  const handleDelete = async () => {
    try {
      await mutateAsync(invoice.id);
    } catch (error) {
      toast.error(error);

      return;
    }

    toast.success(`Draft ${invoice.number} deleted.`);
    // Not awaited: the confirm would stay open meanwhile and take the focus from the job's heading.
    void openJob();
  };

  const handleClick = () => {
    void modal.confirm({
      title: `Delete draft ${invoice.number}?`,
      content: `The draft will be removed and job #${job.number} can be invoiced again. This cannot be undone.`,
      okText: 'Delete draft',
      okButtonProps: { danger: true },
      cancelText: 'Cancel',
      onOk: handleDelete,
    });
  };

  return (
    <Button
      type="text"
      danger
      icon={<DeleteOutlined />}
      onClick={handleClick}
      className={styles.button}
    >
      Delete draft
    </Button>
  );
};
