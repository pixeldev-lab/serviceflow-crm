import { API_ROUTES } from '@shared/constants';
import { invoicesListQuerySchema } from '@shared/schemas';
import type { InvoiceListItemInterface } from '@shared/types';
import { Button, Card } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useInfiniteInvoicesQuery, useInvoicesQuery } from '@/api';
import {
  EmptyState,
  ErrorState,
  ExportCsvButton,
  ListSkeleton,
  MarkPaidModal,
  PageHeader,
} from '@/components';
import { focusElementById, focusElementIfLost } from '@/helpers';
import { useFormFactor, useListQueryParams } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import {
  getInvoiceStatusControlId,
  InvoicesCards,
  InvoicesCompactFilters,
  InvoicesSummary,
  InvoicesTable,
  InvoicesToolbar,
} from './components';
import { toInvoicesFilters } from './helpers';
import styles from './styles.module.css';
import type { InvoicesFilterPatchType } from './types';

export const InvoicesListPage = () => {
  const navigate = useNavigate();
  const { isMobile, isDesktop } = useFormFactor();
  const { params, setParams, setPage, resetFilters, hasActiveFilters } =
    useListQueryParams(invoicesListQuerySchema);
  // The page owns the dialog, so a row that moves or leaves the list does not take it away.
  const [payingInvoice, setPayingInvoice] = useState<InvoiceListItemInterface | null>(null);
  // Only the query for the current layout runs.
  const pagedQuery = useInvoicesQuery(params, !isMobile);
  const infiniteQuery = useInfiniteInvoicesQuery(toInvoicesFilters(params), isMobile);
  const activeQuery = isMobile ? infiniteQuery : pagedQuery;
  const total = isMobile ? infiniteQuery.data?.pages[0]?.total : pagedQuery.data?.total;
  // The table keeps the previous page while the next one loads, the cards do not.
  const isCountLoading = activeQuery.isPending || activeQuery.isPlaceholderData;

  const handleFilter = (patch: InvoicesFilterPatchType) => {
    setParams(patch, { replace: isMobile });
  };

  const handleOpenJobs = () => {
    void navigate(`${ROUTE_PATHS.jobs}?status=completed`);
  };

  const handleRetry = () => {
    void activeQuery.refetch();
  };

  const handleClosePayment = () => {
    setPayingInvoice(null);

    if (payingInvoice) {
      focusElementById(getInvoiceStatusControlId(payingInvoice.id));
    }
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
          onPayRequest={setPayingInvoice}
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
        onPayRequest={setPayingInvoice}
      />
    );
  };

  return (
    <>
      <PageHeader
        title="Invoices"
        // Tablets and desktops leave the height to the table.
        description={isMobile ? 'Billing for completed jobs and payments received.' : undefined}
        extra={
          <ExportCsvButton
            route={API_ROUTES.invoicesExport}
            params={params}
            isDisabled={total === 0}
            isBlock={isMobile}
          />
        }
      />
      <InvoicesSummary params={params} onFilter={handleFilter} />
      <Card className={styles.card}>
        {isDesktop ? (
          <InvoicesToolbar
            params={params}
            setParams={setParams}
            resultCount={total ?? null}
            isCountLoading={isCountLoading}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />
        ) : (
          <InvoicesCompactFilters
            params={params}
            setParams={setParams}
            resultCount={total ?? null}
            isCountLoading={isCountLoading}
          />
        )}
        {renderContent()}
      </Card>
      {payingInvoice && (
        <MarkPaidModal
          invoice={payingInvoice}
          open
          onClose={handleClosePayment}
          onPaid={() => focusElementIfLost(getInvoiceStatusControlId(payingInvoice.id))}
        />
      )}
    </>
  );
};
