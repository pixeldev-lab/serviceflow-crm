import { DeleteOutlined } from '@ant-design/icons';
import { App, Button } from 'antd';
import { useNavigate } from 'react-router';

import { useDeleteInvoiceMutation } from '@/api';
import { useToast } from '@/hooks';

import { getJobRedirect } from './helpers';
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

  const handleDelete = async () => {
    try {
      await mutateAsync(invoice.id);
    } catch (error) {
      toast.error(error);

      return;
    }

    const redirect = getJobRedirect(job.id, backLink);

    toast.success(`Draft ${invoice.number} deleted.`);
    // Replace: going back must not land on the deleted invoice.
    void navigate(redirect.path, { state: redirect.state, replace: true });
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
