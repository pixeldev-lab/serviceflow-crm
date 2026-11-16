import type { ServiceCategoryType } from '@shared/types';
import { Button, Card, Select } from 'antd';

import { useServicesQuery } from '@/api';
import { EmptyState, ErrorState, ListSkeleton, SearchInput } from '@/components';
import { useFormFactor, useListQueryParams } from '@/hooks';

import { ServiceCatalogCards, ServiceCatalogTable } from './components';
import { CATEGORY_OPTIONS, SERVICE_CATALOG_PARAMS_SCHEMA } from './constants';
import { filterServices, getPageItems } from './helpers';
import styles from './styles.module.css';

export const ServiceCatalog = () => {
  const { isMobile } = useFormFactor();
  const { params, setParams, setPage, resetFilters, hasActiveFilters } = useListQueryParams(
    SERVICE_CATALOG_PARAMS_SCHEMA,
  );
  const servicesQuery = useServicesQuery({ includeInactive: true });

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleCategoryChange = (category: ServiceCategoryType | undefined) => {
    setParams({ category });
  };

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

    const filteredServices = filterServices(servicesQuery.data, params);

    if (filteredServices.length === 0) {
      return (
        <EmptyState
          title="No services match your filters"
          description="Try a different search or category."
          action={<Button onClick={resetFilters}>Clear filters</Button>}
        />
      );
    }

    const listProps = {
      services: getPageItems(filteredServices, params.page, params.pageSize),
      total: filteredServices.length,
      page: params.page,
      pageSize: params.pageSize,
      onPageChange: setPage,
    };

    return isMobile ? (
      <ServiceCatalogCards {...listProps} />
    ) : (
      <ServiceCatalogTable {...listProps} />
    );
  };

  return (
    <Card title="Service catalog" className={styles.card}>
      <div className={styles.toolbar}>
        <SearchInput
          className={styles.search}
          value={params.search}
          onSearch={handleSearch}
          placeholder="Search services"
        />
        <Select
          className={styles.category}
          value={params.category}
          onChange={handleCategoryChange}
          options={CATEGORY_OPTIONS}
          placeholder="All categories"
          allowClear
          aria-label="Category"
        />
        {hasActiveFilters && (
          <Button type="link" onClick={resetFilters}>
            Clear filters
          </Button>
        )}
      </div>
      {renderContent()}
    </Card>
  );
};
