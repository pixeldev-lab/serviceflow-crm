import { PlusOutlined } from '@ant-design/icons';
import { addDays, getTodayUtc, getWeekDates, getWeekStart } from '@shared/helpers';
import type { JobListItemInterface } from '@shared/types';
import { Button, Card } from 'antd';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { type MoveJobVariablesInterface, useMoveJobMutation, useScheduleQuery } from '@/api';
import { ErrorState, ListSkeleton, PageHeader } from '@/components';
import { pluralize } from '@/helpers';
import { useFormFactor, useOriginState, useToast } from '@/hooks';

import {
  ScheduleAgenda,
  ScheduleDayStrip,
  ScheduleGrid,
  ScheduleGridSkeleton,
  ScheduleToolbar,
  MoveJobModal,
} from './components';
import {
  buildNewJobPath,
  countJobsByDate,
  getMoveConfirmation,
  getScheduleJobs,
  getSelectedDate,
} from './helpers';
import styles from './styles.module.css';

export const SchedulePage = () => {
  const navigate = useNavigate();
  const originState = useOriginState('Schedule');
  const { isMobile } = useFormFactor();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = getTodayUtc();
  const selectedDate = getSelectedDate(searchParams);
  const weekStart = getWeekStart(selectedDate);
  const weekEnd = addDays(weekStart, 6);
  const dates = getWeekDates(weekStart);
  const scheduleQuery = useScheduleQuery(weekStart);
  const schedule = scheduleQuery.data;
  // While another week loads, the previous one stays on screen (dimmed) until it arrives.
  const isWeekLoading = scheduleQuery.isPlaceholderData;
  const jobs = schedule ? getScheduleJobs(schedule) : [];
  const toast = useToast();
  const moveMutation = useMoveJobMutation();
  // The job whose "Move to…" dialog is open.
  const [movingJob, setMovingJob] = useState<JobListItemInterface | null>(null);

  /**
   * Drops show the result in place; a move from the dialog may land outside the visible day or
   * week, so it confirms where the job went. `mutateAsync` reports every move, also when several
   * run at once (per-call `mutate` callbacks fire only for the latest one).
   */
  const moveJob = (variables: MoveJobVariablesInterface, isConfirmed: boolean) => {
    moveMutation.mutateAsync(variables).then(
      () => {
        if (isConfirmed) {
          toast.success(getMoveConfirmation(variables));
        }
      },
      (error: unknown) => toast.error(error),
    );
  };

  // Today is the default, so it is kept out of the URL.
  const selectDate = (date: string, isReplace = false) => {
    setSearchParams(date === today ? {} : { date }, { replace: isReplace });
  };

  const content = (() => {
    if (scheduleQuery.isPending) {
      return isMobile ? <ListSkeleton rows={4} /> : <ScheduleGridSkeleton />;
    }

    if (scheduleQuery.isError || !schedule) {
      return (
        <ErrorState
          error={scheduleQuery.error}
          onRetry={() => void scheduleQuery.refetch()}
          isRetrying={scheduleQuery.isFetching}
        />
      );
    }

    if (isMobile) {
      return isWeekLoading ? (
        <ListSkeleton rows={4} />
      ) : (
        <ScheduleAgenda
          date={selectedDate}
          jobs={jobs.filter((job) => job.scheduledDate === selectedDate)}
          onMoveRequest={setMovingJob}
        />
      );
    }

    return (
      <ScheduleGrid
        schedule={schedule}
        today={today}
        isFetching={isWeekLoading}
        onMove={(variables) => moveJob(variables, false)}
        onMoveRequest={setMovingJob}
      />
    );
  })();

  return (
    <>
      <PageHeader
        title="Schedule"
        description={
          isMobile
            ? 'Jobs of the day by crew.'
            : 'Jobs of the week by crew. Click an empty slot to plan a job, drag a card to move it.'
        }
        extra={
          // On mobile the agenda has its own "Add job" for the selected day.
          isMobile ? undefined : (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() =>
                void navigate(buildNewJobPath({ date: selectedDate }), { state: originState })
              }
            >
              New job
            </Button>
          )
        }
      />
      <Card className={styles.card}>
        <div className={styles.body}>
          <ScheduleToolbar
            weekStart={weekStart}
            weekEnd={weekEnd}
            summary={schedule && !isWeekLoading ? pluralize(jobs.length, 'job') : undefined}
            isTodayShown={isMobile ? selectedDate === today : weekStart === getWeekStart(today)}
            isFetching={scheduleQuery.isFetching && !scheduleQuery.isPending}
            onPrevious={() => selectDate(addDays(selectedDate, -7))}
            onNext={() => selectDate(addDays(selectedDate, 7))}
            onToday={() => selectDate(today)}
          />
          {isMobile && (
            <ScheduleDayStrip
              dates={dates}
              selectedDate={selectedDate}
              today={today}
              counts={isWeekLoading ? {} : countJobsByDate(jobs)}
              onSelect={(date) => selectDate(date, true)}
            />
          )}
          {content}
        </div>
      </Card>
      {movingJob && schedule && (
        <MoveJobModal
          job={movingJob}
          crews={schedule.crews}
          onMove={(variables) => moveJob(variables, true)}
          onClose={() => setMovingJob(null)}
        />
      )}
    </>
  );
};
