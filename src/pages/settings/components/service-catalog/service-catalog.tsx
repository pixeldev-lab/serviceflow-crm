import { Button, Card } from 'antd';

import { useServicesQuery } from '@/api';
import { EmptyState, ErrorState, ListSkeleton } from '@/components';
import { useFormFactor, useListQueryParams } from '@/hooks';

import {
  CatalogMobileFilters,
  CatalogToolbar,
  ServiceCatalogCards,
  ServiceCatalogTable,
} from './components';
import { SERVICE_CATALOG_PARAMS_SCHEMA } from './constants';
import { filterServices, getPageItems } from './helpers';
import styles from './styles.module.css';

export const ServiceCatalog = () => {
  const { isMobile } = useFormFactor();
  const { params, setParams, setPage, resetFilters, hasActiveFilters } = useListQueryParams(
    SERVICE_CATALOG_PARAMS_SCHEMA,
  );
  const servicesQuery = useServicesQuery({ includeInactive: true });
  const filteredServices = servicesQuery.data ? filterServices(servicesQuery.data, params) : null;

  const handleRetry = () => {
    void servicesQuery.refetch();
  };

  const renderContent = () => {
    if (servicesQuery.isPending) {
      return <ListSkeleton rows={6} columns={4} />;
    }

    if (servicesQuery.isError) {
      return (
        <ErrorState
          error={servicesQuery.error}
          onRetry={handleRetry}
          isRetrying={servicesQuery.isRefetching}
        />
      );
    }

    if (servicesQuery.data.length === 0) {
      return (
        <EmptyState
          title="No services yet"
          description="Add the services you offer to use them in jobs and invoices."
        />
      );
    }

    if (!filteredServices || filteredServices.length === 0) {
      return (
        <EmptyState
          title="No services match your filters"
          description="Try a different search or category."
          action={<Button onClick={resetFilters}>Clear filters</Button>}
        />
      );
    }

    if (isMobile) {
      // A new key per filter set starts the list again from the first batch.
      return (
        <ServiceCatalogCards
          key={`${params.search}|${params.category ?? ''}`}
          services={filteredServices}
        />
      );
    }

    return (
      <ServiceCatalogTable
        services={getPageItems(filteredServices, params.page, params.pageSize)}
        total={filteredServices.length}
        page={params.page}
        pageSize={params.pageSize}
        onPageChange={setPage}
      />
    );
  };

  return (
    <Card title="Service catalog" className={styles.card}>
      {isMobile ? (
        <CatalogMobileFilters
          params={params}
          setParams={setParams}
          resultCount={filteredServices?.length ?? null}
        />
      ) : (
        <CatalogToolbar
          params={params}
          setParams={setParams}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetFilters}
        />
      )}
      {renderContent()}
    </Card>
  );
};
