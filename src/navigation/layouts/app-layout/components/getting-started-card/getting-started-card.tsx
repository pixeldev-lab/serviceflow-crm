import { CheckCircleFilled, MinusOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Progress, Typography } from 'antd';
import type { KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';

import { focusPageHeading } from '@/helpers';
import {
  GETTING_STARTED_STEPS,
  type GettingStartedStepInterface,
  useGettingStarted,
} from '@/hooks';

import {
  GETTING_STARTED_BUTTON_ID,
  GETTING_STARTED_CARD_ID,
  GETTING_STARTED_HEADING_ID,
} from '../../constants';
import { focusElementById } from '../../helpers';
import styles from './styles.module.css';

/**
 * Floating checklist of the demo's key flows (bottom right; full width on phones). Not a dialog:
 * the page stays usable, Escape or "Minimize" folds it into the header button.
 */
export const GettingStartedCard = () => {
  const { panel, setPanel, completedSteps, completedCount, totalCount, isComplete } =
    useGettingStarted();
  const navigate = useNavigate();

  if (panel !== 'open') {
    return null;
  }

  const handleMinimize = () => {
    setPanel('collapsed');
    focusElementById(GETTING_STARTED_BUTTON_ID);
  };

  const handleHide = () => {
    setPanel('dismissed');
    focusPageHeading();
  };

  const handleShowStep = (step: GettingStartedStepInterface) => {
    setPanel('collapsed');
    void navigate(step.path);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      handleMinimize();
    }
  };

  return (
    <section
      id={GETTING_STARTED_CARD_ID}
      aria-labelledby={GETTING_STARTED_HEADING_ID}
      className={styles.card}
      onKeyDown={handleKeyDown}
    >
      <header className={styles.header}>
        <Typography.Title
          id={GETTING_STARTED_HEADING_ID}
          level={2}
          tabIndex={-1}
          className={styles.title}
        >
          {isComplete ? 'You’re all set' : 'Getting started'}
        </Typography.Title>
        <Button
          type="text"
          size="small"
          icon={<MinusOutlined />}
          aria-label="Minimize getting started"
          onClick={handleMinimize}
        />
      </header>
      <div className={styles.progress}>
        <Progress
          percent={(completedCount / totalCount) * 100}
          showInfo={false}
          size="small"
          strokeColor="var(--sf-color-primary)"
          aria-hidden="true"
          className={styles.bar}
        />
        <Typography.Text type="secondary" className={styles.count}>
          {completedCount} of {totalCount} done
        </Typography.Text>
      </div>
      {isComplete && (
        <Typography.Paragraph type="secondary" className={styles.summary}>
          You’ve tried the main flows. Keep exploring: “Reset data” in the top banner starts the
          demo over.
        </Typography.Paragraph>
      )}
      <ol className={styles.steps}>
        {GETTING_STARTED_STEPS.map((step) => {
          const isDone = completedSteps.includes(step.id);

          return (
            <li key={step.id} className={isDone ? styles.stepDone : styles.step}>
              <span className={styles.marker} aria-hidden="true">
                {isDone ? <CheckCircleFilled /> : null}
              </span>
              <span className={styles.stepText}>
                <span className={styles.stepTitle}>
                  {step.title}
                  {isDone && <span className={styles.srOnly}> (done)</span>}
                </span>
                {!isDone && <span className={styles.stepDescription}>{step.description}</span>}
              </span>
              {!isDone && (
                <Button
                  type="link"
                  size="small"
                  className={styles.showMe}
                  aria-label={`Show me: ${step.title}`}
                  onClick={() => handleShowStep(step)}
                >
                  Show me <RightOutlined />
                </Button>
              )}
            </li>
          );
        })}
      </ol>
      <footer className={styles.footer}>
        {isComplete ? (
          <Button type="primary" block onClick={handleHide}>
            Close checklist
          </Button>
        ) : (
          <Button type="link" size="small" className={styles.hide} onClick={handleHide}>
            Hide checklist
          </Button>
        )}
      </footer>
    </section>
  );
};
