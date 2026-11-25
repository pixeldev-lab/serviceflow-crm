import { Tabs } from 'antd';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';

import { PageHeader } from '@/components';
import { useFormFactor } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import {
  AddServiceButton,
  AppearanceCard,
  CompanyProfile,
  DemoDataCard,
  ServiceCatalog,
} from './components';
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
  const isCatalog = activeSection?.key === 'services';
  const [isAddingService, setIsAddingService] = useState(false);

  // Left with the dialog open (the browser's Back): it must not open again on return.
  if (isAddingService && !isCatalog) {
    setIsAddingService(false);
  }

  if (!activeSection) {
    return <Navigate to={ROUTE_PATHS.settings} replace />;
  }

  const handleAddService = () => {
    setIsAddingService(true);
  };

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
        return <ServiceCatalog isAdding={isAddingService} onAddingChange={setIsAddingService} />;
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
        // On phones the button is under the tabs, or opening this tab would move them.
        extra={isCatalog && !isMobile && <AddServiceButton onClick={handleAddService} />}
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
