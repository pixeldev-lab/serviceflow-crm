import { PlusOutlined } from '@ant-design/icons';
import type { ServiceInterface } from '@shared/types';
import { Button, Card } from 'antd';
import { useCallback, useState } from 'react';

import { useServicesQuery } from '@/api';
import { EmptyState, ErrorState, ListSkeleton } from '@/components';
import { focusElementIfLost } from '@/helpers';
import { useFormFactor, useListQueryParams } from '@/hooks';

import {
  CatalogMobileFilters,
  CatalogToolbar,
  ServiceCatalogCards,
  ServiceCatalogTable,
  ServiceFormModal,
} from './components';
import { ADD_SERVICE_BUTTON_ID, SERVICE_CATALOG_PARAMS_SCHEMA } from './constants';
import { filterServices, getPageItems, getServiceButtonId } from './helpers';
import styles from './styles.module.css';
import type { ServiceEditorStateType } from './types';

export const ServiceCatalog = () => {
  const { isMobile } = useFormFactor();
  const { params, setParams, setPage, resetFilters, hasActiveFilters } = useListQueryParams(
    SERVICE_CATALOG_PARAMS_SCHEMA,
  );
  const servicesQuery = useServicesQuery({ includeInactive: true });
  const filteredServices = servicesQuery.data ? filterServices(servicesQuery.data, params) : null;
  const [editor, setEditor] = useState<ServiceEditorStateType>(null);

  const handleRetry = () => {
    void servicesQuery.refetch();
  };

  const handleAdd = () => {
    setEditor({ service: null });
  };

  const handleEdit = useCallback((service: ServiceInterface) => {
    setEditor({ service });
  }, []);

  const handleCloseEditor = () => {
    setEditor(null);
    // The dialog unmounts at once, so it does not return the focus itself.
    focusElementIfLost(
      editor?.service ? getServiceButtonId(editor.service.id) : ADD_SERVICE_BUTTON_ID,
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
          onEdit={handleEdit}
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
        onEdit={handleEdit}
      />
    );
  };

  return (
    <Card
      // From 768 px the tab names the page part, and the toolbar has the button.
      title={isMobile ? 'Service catalog' : undefined}
      extra={
        isMobile && (
          <Button id={ADD_SERVICE_BUTTON_ID} icon={<PlusOutlined />} onClick={handleAdd}>
            Add
          </Button>
        )
      }
      className={styles.card}
    >
      {isMobile ? (
        <CatalogMobileFilters
          params={params}
          setParams={setParams}
          resultCount={filteredServices?.length ?? null}
          isCountLoading={servicesQuery.isPending}
        />
      ) : (
        <CatalogToolbar
          params={params}
          setParams={setParams}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetFilters}
          onAdd={handleAdd}
        />
      )}
      {renderContent()}
      {editor && <ServiceFormModal service={editor.service} onClose={handleCloseEditor} />}
    </Card>
  );
};
