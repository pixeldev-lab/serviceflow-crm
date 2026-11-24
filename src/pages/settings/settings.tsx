import { Tabs } from 'antd';
import { Navigate, useNavigate, useParams } from 'react-router';

import { PageHeader } from '@/components';
import { useFormFactor } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import { AppearanceCard, CompanyProfile, DemoDataCard, ServiceCatalog } from './components';
import { SETTINGS_SECTIONS } from './constants';
import { findSettingsSection } from './helpers';
import styles from './styles.module.css';
import type { SettingsSectionKeyType } from './types';

/**
 * Settings in three tabs with their own paths, so a tab can be linked and reloaded and the
 * catalog keeps its own filters in the query string.
 */
export const SettingsPage = () => {
  const { section } = useParams();
  const navigate = useNavigate();
  const { isMobile } = useFormFactor();
  const activeSection = findSettingsSection(section);

  if (!activeSection) {
    return <Navigate to={ROUTE_PATHS.settings} replace />;
  }

  const handleTabChange = (key: string) => {
    const next = SETTINGS_SECTIONS.find((item) => item.key === key);

    if (next) {
      void navigate(next.path);
    }
  };

  const renderSection = (key: SettingsSectionKeyType) => {
    switch (key) {
      case 'company':
        return <CompanyProfile />;
      case 'services':
        return <ServiceCatalog />;
      case 'preferences':
        return (
          <div className={styles.columns}>
            <AppearanceCard />
            <DemoDataCard />
          </div>
        );
    }
  };

  return (
    <>
      <PageHeader
        title="Settings"
        documentTitle={`${activeSection.label} · Settings`}
        // Tablets and desktops leave the height to the service catalog table.
        description={
          isMobile ? 'Company profile, service catalog, theme and demo data.' : undefined
        }
      />
      <Tabs
        activeKey={activeSection.key}
        onChange={handleTabChange}
        destroyOnHidden
        className={styles.tabs}
        items={SETTINGS_SECTIONS.map((item) => ({
          key: item.key,
          label: item.label,
          children: renderSection(item.key),
        }))}
      />
    </>
  );
};
