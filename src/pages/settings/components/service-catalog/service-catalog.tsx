import { PlusOutlined } from '@ant-design/icons';
import type { ServiceInterface } from '@shared/types';
import { Button, Card } from 'antd';
import { useState } from 'react';

import { useServicesQuery } from '@/api';
import { EmptyState, ErrorState, ListSkeleton } from '@/components';
import { focusElementIfLost } from '@/helpers';
import { useFormFactor, useListQueryParams } from '@/hooks';

import { ADD_SERVICE_BUTTON_ID, AddServiceButton } from '../add-service-button';
import {
  CatalogCompactFilters,
  CatalogToolbar,
  ServiceCatalogCards,
  ServiceCatalogTable,
  ServiceFormModal,
} from './components';
import { SERVICE_CATALOG_PARAMS_SCHEMA } from './constants';
import { filterServices, getPageItems, getServiceButtonId } from './helpers';
import styles from './styles.module.css';
import type { ServiceCatalogPropsInterface } from './types';

export const ServiceCatalog = (props: ServiceCatalogPropsInterface) => {
  const { isAdding, onAddingChange } = props;
  const { isMobile, isDesktop } = useFormFactor();
  const { params, setParams, setPage, resetFilters, hasActiveFilters } = useListQueryParams(
    SERVICE_CATALOG_PARAMS_SCHEMA,
  );
  const servicesQuery = useServicesQuery({ includeInactive: true });
  const filteredServices = servicesQuery.data ? filterServices(servicesQuery.data, params) : null;
  const [editedService, setEditedService] = useState<ServiceInterface | null>(null);

  const handleRetry = () => {
    void servicesQuery.refetch();
  };

  const handleAdd = () => {
    onAddingChange(true);
  };

  const handleCloseEditor = () => {
    setEditedService(null);
    onAddingChange(false);
    // The dialog unmounts at once, so it does not return the focus itself.
    focusElementIfLost(
      editedService ? getServiceButtonId(editedService.id) : ADD_SERVICE_BUTTON_ID,
    );
  };

  const renderContent = () => {
    if (servicesQuery.isPending) {
      return <ListSkeleton rows={6} columns={5} />;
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
          illustration="services"
          title="No services yet"
          description="Add the services you offer to use them in jobs and invoices."
          action={
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              Add service
            </Button>
          }
        />
      );
    }

    if (!filteredServices || filteredServices.length === 0) {
      return (
        <EmptyState
          illustration="search"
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
          onEdit={setEditedService}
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
        onEdit={setEditedService}
      />
    );
  };

  return (
    <>
      {isMobile && (
        <div className={styles.action}>
          <AddServiceButton isBlock onClick={handleAdd} />
        </div>
      )}
      <Card className={styles.card}>
        {isDesktop ? (
          <CatalogToolbar
            params={params}
            setParams={setParams}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />
        ) : (
          <CatalogCompactFilters
            params={params}
            setParams={setParams}
            resultCount={filteredServices?.length ?? null}
            isCountLoading={servicesQuery.isPending}
          />
        )}
        {renderContent()}
      </Card>
      {(isAdding || editedService) && (
        <ServiceFormModal service={editedService} onClose={handleCloseEditor} />
      )}
    </>
  );
};
