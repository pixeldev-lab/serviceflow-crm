import { PageHeader } from '@/components';

import { CompanyProfile, ServiceCatalog } from './components';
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
      </div>
    </>
  );
};
