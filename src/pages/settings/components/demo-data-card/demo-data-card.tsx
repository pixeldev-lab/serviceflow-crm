import { ReloadOutlined } from '@ant-design/icons';
import { Button, Card, Typography } from 'antd';

import { useResetDemoData } from '@/hooks';

import styles from './styles.module.css';

/** Replaces the visitor's workspace with fresh demo data (asks for confirmation first). */
export const DemoDataCard = () => {
  const handleReset = useResetDemoData();

  return (
    <Card title="Demo data" className={styles.card}>
      <div className={styles.body}>
        <Typography.Text type="secondary">
          Your changes are private to this browser and are removed after 48 hours without a visit.
          Reset to start again with fresh clients, jobs and invoices.
        </Typography.Text>
        <Button danger icon={<ReloadOutlined />} onClick={handleReset}>
          Reset demo data
        </Button>
      </div>
    </Card>
  );
};
