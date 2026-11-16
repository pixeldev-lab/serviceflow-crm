import { PageHeader } from '@/components';

import { ServiceCatalog } from './components';

export const SettingsPage = () => {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Company profile, service catalog, theme and demo data."
      />
      <ServiceCatalog />
    </>
  );
};
