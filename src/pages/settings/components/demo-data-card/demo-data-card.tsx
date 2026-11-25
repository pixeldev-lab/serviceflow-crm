import { ReloadOutlined } from '@ant-design/icons';
import { Button, Card, Typography } from 'antd';
import { WORKSPACE_TTL_HOURS } from '@shared/constants';

import { useResetDemoData } from '@/hooks';

import styles from './styles.module.css';

/** Replaces the visitor's workspace with fresh demo data (asks for confirmation first). */
export const DemoDataCard = () => {
  const handleReset = useResetDemoData();

  return (
    <Card title="Demo data" className={styles.card}>
      <div className={styles.body}>
        <Typography.Text type="secondary">
          Your changes and added photos are private to this browser and are kept for{' '}
          {WORKSPACE_TTL_HOURS} hours. Reset to start again with fresh clients, jobs and invoices.
        </Typography.Text>
        <Button danger icon={<ReloadOutlined />} onClick={handleReset}>
          Reset demo data
        </Button>
      </div>
    </Card>
  );
};
