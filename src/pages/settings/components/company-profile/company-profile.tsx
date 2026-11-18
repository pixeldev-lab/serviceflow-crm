import { Card } from 'antd';

import { useCompanyQuery } from '@/api';
import { ErrorState, FormSkeleton } from '@/components';

import { CompanyProfileForm } from './components';
import styles from './styles.module.css';

/** Company details printed on invoices, tax rate and payment terms for new invoices. */
export const CompanyProfile = () => {
  const companyQuery = useCompanyQuery();

  const handleRetry = () => {
    void companyQuery.refetch();
  };

  const renderContent = () => {
    if (companyQuery.isPending) {
      return <FormSkeleton />;
    }

    if (companyQuery.isError) {
      return (
        <ErrorState
          error={companyQuery.error}
          onRetry={handleRetry}
          isRetrying={companyQuery.isRefetching}
          isCompact
        />
      );
    }

    return <CompanyProfileForm company={companyQuery.data} />;
  };

  return (
    <Card title="Company profile" className={styles.card}>
      {renderContent()}
    </Card>
  );
};
