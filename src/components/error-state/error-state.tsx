import { InfoCircleFilled, ReloadOutlined } from '@ant-design/icons';
import { Button, Result } from 'antd';
import { Fragment } from 'react';

import { getErrorContent } from '@/helpers';

import styles from './styles.module.css';
import type { ErrorStatePropsInterface } from './types';

export const ErrorState = (props: ErrorStatePropsInterface) => {
  const { error, onRetry, isRetrying = false, isCompact = false, action } = props;
  const { title, description, tone } = getErrorContent(error);

  return (
    <div className={isCompact ? styles.compact : styles.root} role="alert">
      <Result
        status={tone}
        // antd shows an exclamation mark for info, which reads as an error.
        icon={tone === 'info' ? <InfoCircleFilled /> : undefined}
        title={title}
        subTitle={description}
        extra={[
          action ? <Fragment key="action">{action}</Fragment> : null,
          onRetry && (
            <Button key="retry" icon={<ReloadOutlined />} loading={isRetrying} onClick={onRetry}>
              Try again
            </Button>
          ),
        ]}
      />
    </div>
  );
};
