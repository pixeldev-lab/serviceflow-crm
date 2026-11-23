import { API_ROUTES } from '@shared/constants';
import { invoicesListQuerySchema } from '@shared/schemas';
import type { InvoiceStatusType } from '@shared/types';
import { Button, Card } from 'antd';
import { useNavigate } from 'react-router';

import { useInfiniteInvoicesQuery, useInvoicesQuery } from '@/api';
import { EmptyState, ErrorState, ExportCsvButton, ListSkeleton, PageHeader } from '@/components';
import { useFormFactor, useListQueryParams } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import {
  InvoicesCards,
  InvoicesMobileFilters,
  InvoicesSummary,
  InvoicesTable,
  InvoicesToolbar,
} from './components';
import { toInvoicesFilters, toStatusPatch } from './helpers';
import styles from './styles.module.css';

export const InvoicesListPage = () => {
  const navigate = useNavigate();
  const { isMobile } = useFormFactor();
  const { params, setParams, setPage, resetFilters, hasActiveFilters } =
    useListQueryParams(invoicesListQuerySchema);
  // Only the query for the current layout runs.
  const pagedQuery = useInvoicesQuery(params, !isMobile);
  const infiniteQuery = useInfiniteInvoicesQuery(toInvoicesFilters(params), isMobile);
  const activeQuery = isMobile ? infiniteQuery : pagedQuery;
  const total = isMobile ? infiniteQuery.data?.pages[0]?.total : pagedQuery.data?.total;

  const handleStatusChange = (status: InvoiceStatusType[]) => {
    setParams(toStatusPatch(status), { replace: isMobile });
  };

  const handleOpenJobs = () => {
    void navigate(`${ROUTE_PATHS.jobs}?status=completed`);
  };

  const handleRetry = () => {
    void activeQuery.refetch();
  };

  const handleLoadMore = () => {
    void infiniteQuery.fetchNextPage();
  };

  const renderContent = () => {
    if (activeQuery.isPending) {
      return <ListSkeleton rows={8} columns={6} />;
    }

    if (activeQuery.isError) {
      return (
        <ErrorState
          error={activeQuery.error}
          onRetry={handleRetry}
          isRetrying={activeQuery.isRefetching}
        />
      );
    }

    if (total === 0) {
      return hasActiveFilters ? (
        <EmptyState
          illustration="search"
          title="No invoices match your filters"
          description="Try a different search, status or payment dates."
          action={<Button onClick={resetFilters}>Clear filters</Button>}
        />
      ) : (
        <EmptyState
          illustration="invoices"
          title="No invoices yet"
          description="Invoices are created from completed jobs."
          action={
            <Button type="primary" onClick={handleOpenJobs}>
              View completed jobs
            </Button>
          }
        />
      );
    }

    if (isMobile) {
      return (
        <InvoicesCards
          invoices={infiniteQuery.data?.pages.flatMap((page) => page.items) ?? []}
          total={total ?? 0}
          hasMore={infiniteQuery.hasNextPage}
          isLoadingMore={infiniteQuery.isFetchingNextPage}
          onLoadMore={handleLoadMore}
        />
      );
    }

    return (
      <InvoicesTable
        invoices={pagedQuery.data?.items ?? []}
        total={total ?? 0}
        params={params}
        setParams={setParams}
        onPageChange={setPage}
        isFetching={pagedQuery.isPlaceholderData}
      />
    );
  };

  return (
    <>
      <PageHeader
        title="Invoices"
        description="Billing for completed jobs and payments received."
        extra={
          <ExportCsvButton
            route={API_ROUTES.invoicesExport}
            params={params}
            isDisabled={total === 0}
            isBlock={isMobile}
          />
        }
      />
      <InvoicesSummary status={params.status} onStatusChange={handleStatusChange} />
      <Card className={styles.card}>
        {isMobile ? (
          <InvoicesMobileFilters
            params={params}
            setParams={setParams}
            resultCount={total ?? null}
          />
        ) : (
          <InvoicesToolbar
            params={params}
            setParams={setParams}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />
        )}
        {renderContent()}
      </Card>
    </>
  );
};
