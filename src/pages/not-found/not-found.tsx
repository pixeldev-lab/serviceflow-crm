import { Button, Result } from 'antd';
import { useNavigate } from 'react-router';

import { ROUTE_PATHS } from '@/navigation/route-paths';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  const handleBackClick = () => {
    void navigate(ROUTE_PATHS.dashboard);
  };

  return (
    <Result
      status="404"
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
