import { CREW_DAY_CAPACITY_MINUTES } from '@shared/constants';
import type { CrewWorkloadInterface } from '@shared/types';

import type { CrewJobCountsRowInterface, CrewWorkloadDayRowInterface } from './types';

/** Monday to Friday are working days (the week starts on Monday). */
const getDayCapacity = (dayIndex: number) => (dayIndex < 5 ? CREW_DAY_CAPACITY_MINUTES : 0);

/** Every day of the week for one crew; days without jobs get zeros. */
export const toCrewWorkload = (
  crewId: string,
  weekDates: string[],
  dayRows: CrewWorkloadDayRowInterface[],
  countsRow: CrewJobCountsRowInterface | undefined,
): CrewWorkloadInterface => {
  const days = weekDates.map((date, index) => {
    const row = dayRows.find((item) => item.crew_id === crewId && item.scheduled_date === date);

    return {
      date,
      minutes: row?.minutes ?? 0,
      jobCount: row?.job_count ?? 0,
      capacityMinutes: getDayCapacity(index),
    };
  });

  return {
    crewId,
    days,
    bookedMinutes: days.reduce((sum, day) => sum + day.minutes, 0),
    capacityMinutes: days.reduce((sum, day) => sum + day.capacityMinutes, 0),
    openJobCount: countsRow?.open_count ?? 0,
    completedJobCount: countsRow?.completed_count ?? 0,
  };
};
