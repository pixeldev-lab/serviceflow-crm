import { Button, Result } from 'antd';
import { useNavigate } from 'react-router';

import { Illustration } from '@/components';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import styles from './styles.module.css';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  const handleBackClick = () => {
    void navigate(ROUTE_PATHS.dashboard);
  };

  return (
    <Result
      icon={<Illustration name="not-found" />}
      classNames={{ icon: styles.icon }}
      title="Page not found"
      subTitle="The page you are looking for does not exist or has been moved."
      extra={
        <Button type="primary" onClick={handleBackClick}>
          Back to dashboard
        </Button>
      }
    />
  );
};
