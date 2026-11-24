import { Button, Modal, Typography } from 'antd';
import { useCallback, useId, useState } from 'react';

import { useCompanyQuery, useWorkspaceQuery } from '@/api';
import { Illustration } from '@/components';
import { focusElementById } from '@/helpers';
import { GETTING_STARTED_STEPS, useGettingStarted } from '@/hooks';

import { GETTING_STARTED_HEADING_ID } from '../../constants';
import { labelDialogByHeading } from '../../helpers';

import { STEP_ICONS } from './constants';
import styles from './styles.module.css';

/** Shown once, when the visitor's workspace has just been created. */
export const WelcomeModal = () => {
  const { data: workspace } = useWorkspaceQuery();
  const { data: company } = useCompanyQuery();
  const [isDismissed, setIsDismissed] = useState(false);
  const { setPanel } = useGettingStarted();
  const titleId = useId();

  const handleClose = () => {
    setIsDismissed(true);
  };

  const handleShowAround = () => {
    setIsDismissed(true);
    setPanel('open');
  };

  // Focus goes to the checklist once the modal has let it go (antd returns it on close).
  const handleAfterClose = () => {
    if (document.getElementById(GETTING_STARTED_HEADING_ID)) {
      focusElementById(GETTING_STARTED_HEADING_ID);
    }
  };

  // The heading takes focus as soon as it mounts, before antd's focus lock (which would put it
  // on ×, painted like a hovered button until the open animation ended). Screen readers start
  // with the title; Tab still reaches every button. Stable, so a re-render (the company name
  // arriving) does not pull focus back from a button.
  const handleHeadingRef = useCallback((heading: HTMLElement | null) => {
    labelDialogByHeading(heading);
    heading?.focus({ preventScroll: true });
  }, []);

  return (
    <Modal
      open={Boolean(workspace?.isNew) && !isDismissed}
      onCancel={handleClose}
      afterClose={handleAfterClose}
      footer={
        <div className={styles.actions}>
          <Button size="large" onClick={handleClose}>
            Explore on my own
          </Button>
          <Button type="primary" size="large" onClick={handleShowAround}>
            Show me around
          </Button>
        </div>
      }
      width={520}
      classNames={{ body: styles.body }}
      centered
    >
      <div className={styles.content}>
        <Illustration name="welcome" size="hero" />
        <Typography.Title
          id={titleId}
          ref={handleHeadingRef}
          tabIndex={-1}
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
          {GETTING_STARTED_STEPS.map((step) => {
            const Icon = STEP_ICONS[step.id];

            return (
              <li key={step.id} className={styles.flow}>
                <span className={styles.flowIcon} aria-hidden="true">
                  <Icon />
                </span>
                <span>{step.description}</span>
              </li>
            );
          })}
        </ul>
        <Typography.Text type="secondary" className={styles.note}>
          Use “Reset data” at the top of the page to start over. Inactive workspaces are deleted
          after 48 hours.
        </Typography.Text>
      </div>
    </Modal>
  );
};
