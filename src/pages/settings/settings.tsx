import { PageHeader } from '@/components';

import { AppearanceCard, CompanyProfile, DemoDataCard, ServiceCatalog } from './components';
import styles from './styles.module.css';

export const SettingsPage = () => {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Company profile, service catalog, theme and demo data."
      />
      <div className={styles.content}>
        <CompanyProfile />
        <ServiceCatalog />
        <div className={styles.columns}>
          <AppearanceCard />
          <DemoDataCard />
        </div>
      </div>
    </>
  );
};
