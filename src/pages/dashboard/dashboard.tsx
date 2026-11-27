import { useDashboardQuery } from '@/api';
import { ErrorState, PageHeader } from '@/components';

import {
  DashboardSkeleton,
  JobsByStatusCard,
  KpiCards,
  NeedsAttentionCard,
  RecentActivityCard,
  RevenueByServiceCard,
  RevenueTrendCard,
  TodayJobsCard,
} from './components';
import styles from './styles.module.css';

export const DashboardPage = () => {
  const dashboardQuery = useDashboardQuery();

  const handleRetry = () => {
    void dashboardQuery.refetch();
  };

  const renderContent = () => {
    if (dashboardQuery.isPending) {
      return <DashboardSkeleton />;
    }

    if (dashboardQuery.isError) {
      return (
        <ErrorState
          error={dashboardQuery.error}
          onRetry={handleRetry}
          isRetrying={dashboardQuery.isRefetching}
        />
      );
    }

    const dashboard = dashboardQuery.data;

    return (
      <div className={styles.content}>
        <KpiCards dashboard={dashboard} />
        <div className={styles.grid}>
          <div className={styles.attention}>
            <NeedsAttentionCard attention={dashboard.attention} today={dashboard.today} />
          </div>
          <div className={styles.operations}>
            <TodayJobsCard jobs={dashboard.todayJobs} today={dashboard.today} />
            <JobsByStatusCard statuses={dashboard.jobsByStatus} today={dashboard.today} />
          </div>
          <div className={styles.trend}>
            <RevenueTrendCard months={dashboard.revenueByMonth} />
          </div>
          <div className={styles.services}>
            <RevenueByServiceCard
              categories={dashboard.revenueByCategory}
              periodMonths={dashboard.revenueByMonth.length}
            />
          </div>
          <div className={styles.activity}>
            <RecentActivityCard activities={dashboard.recentActivity} />
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <PageHeader title="Dashboard" description="Revenue, jobs and what is happening today." />
      {renderContent()}
    </>
  );
};
