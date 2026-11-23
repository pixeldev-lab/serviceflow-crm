import { ReloadOutlined } from '@ant-design/icons';
import { Button, Result } from 'antd';

import { isApiRequestError } from '@/api';
import { getErrorContent } from '@/helpers';
import { useDocumentTitle, usePageHeadingFocus } from '@/hooks';

import { Illustration } from '../illustration';
import styles from './styles.module.css';
import type { RecordErrorStatePropsInterface } from './types';

/**
 * A details page whose record did not load: the whole page, so it has the page heading and the
 * tab title. A missing record is not a failure: it gets a drawing and no retry.
 */
export const RecordErrorState = (props: RecordErrorStatePropsInterface) => {
  const { recordName, error, onRetry, isRetrying = false, action } = props;
  const isNotFound = isApiRequestError(error) && error.code === 'NOT_FOUND';
  const content = getErrorContent(error);
  const title = isNotFound ? `${recordName} not found` : content.title;
  const headingRef = usePageHeadingFocus<HTMLHeadingElement>();

  useDocumentTitle(title);

  return (
    <div className={styles.page} role={isNotFound ? undefined : 'alert'}>
      <Result
        status={content.tone}
        icon={isNotFound ? <Illustration name="not-found" /> : undefined}
        classNames={{ icon: isNotFound ? styles.icon : undefined }}
        title={
          <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
            {title}
          </h1>
        }
        subTitle={
          isNotFound ? 'It may have been removed, or the demo data was reset.' : content.description
        }
        extra={
          <>
            {action}
            {!isNotFound && (
              <Button icon={<ReloadOutlined />} loading={isRetrying} onClick={onRetry}>
                Try again
              </Button>
            )}
          </>
        }
      />
    </div>
  );
};
