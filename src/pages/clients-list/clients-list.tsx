import { PlusOutlined } from '@ant-design/icons';
import { API_ROUTES } from '@shared/constants';
import { clientsListQuerySchema } from '@shared/schemas';
import { Button, Card } from 'antd';
import { useNavigate } from 'react-router';

import { useClientsQuery, useClientTagsQuery, useInfiniteClientsQuery } from '@/api';
import { EmptyState, ErrorState, ExportCsvButton, ListSkeleton, PageHeader } from '@/components';
import { useFormFactor, useListQueryParams, useOriginState } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import { ClientsCards, ClientsCompactFilters, ClientsTable, ClientsToolbar } from './components';
import { toClientsFilters } from './helpers';
import styles from './styles.module.css';

export const ClientsListPage = () => {
  const navigate = useNavigate();
  const originState = useOriginState('Clients');
  const { isMobile, isDesktop } = useFormFactor();
  const { params, setParams, setPage, resetFilters, hasActiveFilters } =
    useListQueryParams(clientsListQuerySchema);
  const tagsQuery = useClientTagsQuery();
  // Only the query for the current layout runs.
  const pagedQuery = useClientsQuery(params, !isMobile);
  const infiniteQuery = useInfiniteClientsQuery(toClientsFilters(params), isMobile);
  const activeQuery = isMobile ? infiniteQuery : pagedQuery;
  const total = isMobile ? infiniteQuery.data?.pages[0]?.total : pagedQuery.data?.total;
  // The table keeps the previous page while the next one loads, the cards do not.
  const isCountLoading = activeQuery.isPending || activeQuery.isPlaceholderData;
  const tags = tagsQuery.data ?? [];

  const handleNewClient = () => {
    void navigate(ROUTE_PATHS.clientNew, { state: originState });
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
          title="No clients match your filters"
          description="Try a different search, type or tag."
          action={<Button onClick={resetFilters}>Clear filters</Button>}
        />
      ) : (
        <EmptyState
          illustration="clients"
          title="No clients yet"
          description="Add your first client to start scheduling jobs."
          action={
            <Button type="primary" icon={<PlusOutlined />} onClick={handleNewClient}>
              New client
            </Button>
          }
        />
      );
    }

    if (isMobile) {
      return (
        <ClientsCards
          clients={infiniteQuery.data?.pages.flatMap((page) => page.items) ?? []}
          total={total ?? 0}
          hasMore={infiniteQuery.hasNextPage}
          isLoadingMore={infiniteQuery.isFetchingNextPage}
          onLoadMore={handleLoadMore}
        />
      );
    }

    return (
      <ClientsTable
        clients={pagedQuery.data?.items ?? []}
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
        title="Clients"
        // Tablets and desktops leave the height to the table.
        description={
          isMobile ? 'Residential and commercial clients, their properties and history.' : undefined
        }
        extra={
          <div className={styles.headerActions}>
            <ExportCsvButton
              route={API_ROUTES.clientsExport}
              params={params}
              isDisabled={total === 0}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={handleNewClient}>
              New client
            </Button>
          </div>
        }
      />
      <Card className={styles.card}>
        {isDesktop ? (
          <ClientsToolbar
            params={params}
            setParams={setParams}
            tags={tags}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />
        ) : (
          <ClientsCompactFilters
            params={params}
            setParams={setParams}
            tags={tags}
            resultCount={total ?? null}
            isCountLoading={isCountLoading}
          />
        )}
        {renderContent()}
      </Card>
    </>
  );
};
