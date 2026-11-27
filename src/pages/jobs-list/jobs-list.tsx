import { PlusOutlined } from '@ant-design/icons';
import { API_ROUTES } from '@shared/constants';
import { jobsListQuerySchema } from '@shared/schemas';
import { toSearchParams } from '@shared/helpers';
import type { JobStatusType } from '@shared/types';
import { Button, Card } from 'antd';
import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import {
  useInfiniteJobsQuery,
  useJobsBoardQuery,
  useJobsQuery,
  useTeamQuery,
  useWorkspaceKey,
} from '@/api';
import {
  EmptyState,
  ErrorState,
  ExportCsvButton,
  ListSkeleton,
  PageHeader,
  ScheduleJobModal,
} from '@/components';
import { runWhenIdle } from '@/helpers';
import { useFormFactor, useListQueryParams, useOriginState, useScheduleJob } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import {
  JobsBoardSkeleton,
  JobsBulkBar,
  JobsCards,
  JobsCompactFilters,
  JobsSelectionBar,
  JobsStatusChips,
  JobsTable,
  JobsToolbar,
  JobsViewSwitch,
} from './components';
import { JOBS_BOARD_LOADER, JOBS_BOARD_PRELOAD_TIMEOUT_MS } from './constants';
import { getFiltersKey, isBoardEmpty, toBoardFilters, toJobsFilters } from './helpers';
import styles from './styles.module.css';
import type { JobsSelectionInterface, JobsViewType } from './types';

const JobsBoard = lazy(() => JOBS_BOARD_LOADER().then((module) => ({ default: module.JobsBoard })));

export const JobsListPage = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const originState = useOriginState('Jobs');
  const { isMobile, isDesktop } = useFormFactor();
  // Phones show the list at both addresses: the status chips and cards do the board's job there.
  const isBoard = pathname === ROUTE_PATHS.jobsBoard && !isMobile;
  const { params, setParams, setPage, resetFilters, hasActiveFilters } =
    useListQueryParams(jobsListQuerySchema);
  const teamQuery = useTeamQuery();
  // The board has its own: its cards take the focus along.
  const scheduleJob = useScheduleJob();
  // Only the query for the current layout runs.
  const pagedQuery = useJobsQuery(params, !isMobile && !isBoard);
  const infiniteQuery = useInfiniteJobsQuery(toJobsFilters(params), isMobile);
  const activeQuery = isMobile ? infiniteQuery : pagedQuery;
  const total = isMobile ? infiniteQuery.data?.pages[0]?.total : pagedQuery.data?.total;
  // The table keeps the previous page while the next one loads, the cards do not.
  const isCountLoading = !isBoard && (activeQuery.isPending || activeQuery.isPlaceholderData);
  // The board's columns load apart.
  const resultCount = isBoard ? null : (total ?? null);
  const workspaceKey = useWorkspaceKey();
  const selectionKey = `${workspaceKey}|${getFiltersKey(params)}`;
  const [selection, setSelection] = useState<JobsSelectionInterface>({ key: '', ids: [] });
  const [isSelecting, setIsSelecting] = useState(false);
  // A selection made under other filters or before a reset does not apply to what is on screen now.
  const selectedIds = selection.key === selectionKey ? selection.ids : [];

  const boardFilters = toBoardFilters(params);
  // The same queries as the board's, for the export button.
  const boardColumns = useJobsBoardQuery(boardFilters, isBoard);
  // The board ignores a status filter in the URL, so it does not count there.
  const hasShownFilters = isBoard ? toSearchParams(boardFilters).size > 0 : hasActiveFilters;

  useEffect(
    () =>
      isMobile
        ? undefined
        : runWhenIdle(() => {
            // A failed preload is retried when the board is opened.
            JOBS_BOARD_LOADER().catch(() => undefined);
          }, JOBS_BOARD_PRELOAD_TIMEOUT_MS),
    [isMobile],
  );

  const setSelectedIds = (ids: string[]) => {
    setSelection({ key: selectionKey, ids });
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  // Functional update, so quick taps in a row never overwrite each other.
  const handleToggleJob = (jobId: string) => {
    setSelection((current) => {
      const ids = current.key === selectionKey ? current.ids : [];

      return {
        key: selectionKey,
        ids: ids.includes(jobId) ? ids.filter((id) => id !== jobId) : [...ids, jobId],
      };
    });
  };

  const handleToggleSelecting = () => {
    setIsSelecting(!isSelecting);
    clearSelection();
  };

  const handleBulkDone = () => {
    clearSelection();
    setIsSelecting(false);
  };

  const handleStatusChipsChange = (status: JobStatusType[]) => {
    setParams({ status }, { replace: true });
  };

  const handleViewChange = (view: JobsViewType) => {
    void navigate({
      pathname: view === 'board' ? ROUTE_PATHS.jobsBoard : ROUTE_PATHS.jobs,
      search: toSearchParams(boardFilters).toString(),
    });
  };

  const handleNewJob = () => {
    void navigate(ROUTE_PATHS.jobNew, { state: originState });
  };

  const handleRetry = () => {
    void activeQuery.refetch();
  };

  const handleLoadMore = () => {
    void infiniteQuery.fetchNextPage();
  };

  const emptyState = hasShownFilters ? (
    <EmptyState
      illustration="search"
      title="No jobs match your filters"
      description={
        isBoard
          ? 'Try a different search, crew, priority or date range.'
          : 'Try a different search, status, crew or date range.'
      }
      action={<Button onClick={resetFilters}>Clear filters</Button>}
    />
  ) : (
    <EmptyState
      illustration="jobs"
      title="No jobs yet"
      description="Create a job to schedule work for a client."
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleNewJob}>
          New job
        </Button>
      }
    />
  );

  // The list needs no explanation; it leaves the height to the table. The board's hint stays.
  const listDescription = isMobile
    ? 'Every job across crews, with status, schedule and value.'
    : undefined;
  const description = isBoard
    ? 'Jobs by status. Drag a card or use its status menu to move it.'
    : listDescription;

  const renderContent = () => {
    if (isBoard) {
      return (
        <Suspense fallback={<JobsBoardSkeleton />}>
          <JobsBoard filters={boardFilters} emptyState={emptyState} />
        </Suspense>
      );
    }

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
      return emptyState;
    }

    if (isMobile) {
      return (
        <JobsCards
          jobs={infiniteQuery.data?.pages.flatMap((page) => page.items) ?? []}
          total={total ?? 0}
          hasMore={infiniteQuery.hasNextPage}
          isLoadingMore={infiniteQuery.isFetchingNextPage}
          onLoadMore={handleLoadMore}
          isSelecting={isSelecting}
          selectedIds={selectedIds}
          onToggleSelecting={handleToggleSelecting}
          onToggleJob={handleToggleJob}
          onScheduleRequest={scheduleJob.requestSchedule}
        />
      );
    }

    return (
      <JobsTable
        jobs={pagedQuery.data?.items ?? []}
        total={total ?? 0}
        params={params}
        setParams={setParams}
        onPageChange={setPage}
        isFetching={pagedQuery.isPlaceholderData}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onScheduleRequest={scheduleJob.requestSchedule}
      />
    );
  };

  return (
    <div className={isMobile && isSelecting ? styles.withSelectionBar : undefined}>
      <PageHeader
        title="Jobs"
        documentTitle={isBoard ? 'Jobs board' : undefined}
        description={description}
        isDescriptionInline={isBoard}
        extra={
          <>
            {!isMobile && (
              <JobsViewSwitch value={isBoard ? 'board' : 'list'} onChange={handleViewChange} />
            )}
            <ExportCsvButton
              route={API_ROUTES.jobsExport}
              params={isBoard ? { ...params, status: [], invoice: undefined } : params}
              isDisabled={isBoard ? isBoardEmpty(boardColumns) : total === 0}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={handleNewJob}>
              New job
            </Button>
          </>
        }
      />
      <Card className={styles.card}>
        {isDesktop ? (
          <JobsToolbar
            params={params}
            setParams={setParams}
            team={teamQuery.data}
            isStatusHidden={isBoard}
            resultCount={resultCount}
            isCountLoading={isCountLoading}
            hasActiveFilters={hasShownFilters}
            onResetFilters={resetFilters}
          />
        ) : (
          <JobsCompactFilters
            params={params}
            setParams={setParams}
            team={teamQuery.data}
            isStatusHidden={isBoard}
            resultCount={resultCount}
            isCountLoading={isCountLoading}
          />
        )}
        {isMobile && (
          <div className={styles.statusRow}>
            <JobsStatusChips value={params.status} onChange={handleStatusChipsChange} />
          </div>
        )}
        {!isMobile && !isBoard && selectedIds.length > 0 && (
          <JobsBulkBar selectedIds={selectedIds} team={teamQuery.data} onClear={clearSelection} />
        )}
        {renderContent()}
      </Card>
      {isMobile && isSelecting && (
        <JobsSelectionBar selectedIds={selectedIds} team={teamQuery.data} onDone={handleBulkDone} />
      )}
      <ScheduleJobModal scheduleJob={scheduleJob} />
    </div>
  );
};
