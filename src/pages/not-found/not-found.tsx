import { Button, Result } from 'antd';
import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router';

import { Illustration } from '@/components';
import { useDocumentTitle, usePageHeadingFocus } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import styles from './styles.module.css';

export const NotFoundPage = () => {
  const navigate = useNavigate();
  const headingRef = usePageHeadingFocus<HTMLHeadingElement>();

  useDocumentTitle('Page not found');

  // A real link (href) for assistive tech and "open in new tab", navigated inside the app.
  const handleBackClick = (event: MouseEvent<HTMLElement>) => {
    event.preventDefault();
    void navigate(ROUTE_PATHS.dashboard);
  };

  return (
    <Result
      icon={<Illustration name="not-found" />}
      classNames={{ icon: styles.icon }}
      title={
        <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
          Page not found
        </h1>
      }
      subTitle="The page you are looking for does not exist or has been moved."
      extra={
        <Button type="primary" href={ROUTE_PATHS.dashboard} onClick={handleBackClick}>
          Back to dashboard
        </Button>
      }
    />
  );
};
