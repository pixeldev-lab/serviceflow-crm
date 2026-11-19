import { Button, Modal, Typography } from 'antd';
import { useId, useState } from 'react';

import { useCompanyQuery, useWorkspaceQuery } from '@/api';
import { Illustration } from '@/components';

import { SUGGESTED_FLOWS } from './constants';
import { labelDialogByHeading } from './helpers';
import styles from './styles.module.css';

/** Shown once, when the visitor's workspace has just been created. */
export const WelcomeModal = () => {
  const { data: workspace } = useWorkspaceQuery();
  const { data: company } = useCompanyQuery();
  const [isDismissed, setIsDismissed] = useState(false);
  const titleId = useId();

  const handleClose = () => {
    setIsDismissed(true);
  };

  return (
    <Modal
      open={Boolean(workspace?.isNew) && !isDismissed}
      onCancel={handleClose}
      footer={
        <Button type="primary" size="large" block onClick={handleClose}>
          Start exploring
        </Button>
      }
      width={520}
      centered
    >
      <div className={styles.content}>
        <Illustration name="welcome" size="hero" />
        <Typography.Title
          id={titleId}
          ref={labelDialogByHeading}
          level={3}
          className={styles.title}
        >
          Welcome to ServiceFlow
        </Typography.Title>
        <Typography.Paragraph type="secondary" className={styles.lead}>
          A demo CRM for {company?.name ?? 'a landscaping company'}. You are signed in as Alex
          Morgan, the office manager. This workspace is your private copy: create, edit and break
          anything.
        </Typography.Paragraph>
        <ul className={styles.flows}>
          {SUGGESTED_FLOWS.map((flow) => {
            const Icon = flow.icon;

            return (
              <li key={flow.key} className={styles.flow}>
                <span className={styles.flowIcon} aria-hidden="true">
                  <Icon />
                </span>
                <span>{flow.text}</span>
              </li>
            );
          })}
        </ul>
        <Typography.Text type="secondary" className={styles.note}>
          Use “Reset data” in the top banner to start over. Inactive workspaces are deleted after 48
          hours.
        </Typography.Text>
      </div>
    </Modal>
  );
};
