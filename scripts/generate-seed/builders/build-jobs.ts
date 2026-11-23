import { estimateJobDuration } from '../../../shared/helpers/index.ts';
import type { JobPriorityType, JobStatusType } from '../../../shared/types/index.ts';
import { CATEGORY_CREWS, CREWS, JOB_NOTES, MINUTES_PER_DAY, SERVICES } from '../constants.ts';
import { formatTime, padNumber } from '../helpers.ts';
import type {
  JobPlanInterface,
  JobSeedInterface,
  JobsContextInterface,
  JobSlotInterface,
  LineItemSeedInterface,
  RandomInterface,
  StatusHistoryEntrySeedInterface,
} from '../types.ts';
import { buildJobPlans } from './build-job-plans.ts';

const WORK_DAY_START = 7 * 60 + 30;
const WORK_DAY_END = 17 * 60 + 30;
const TRAVEL_MINUTES = 30;
const DEFAULT_DURATION_MINUTES = 60;
const FIRST_JOB_NUMBER = 1001;
/** Today's first jobs that start before 9:00 are under way; the others wait to be started. */
const FIRST_JOBS_END = 9 * 60;
const MAX_JOBS_UNDER_WAY = 2;

const getDuration = (lineItems: LineItemSeedInterface[]): number =>
  estimateJobDuration(
    lineItems.map((item) => ({
      durationMinutes:
        SERVICES.find((service) => service.id === item.serviceId)?.durationMinutes ??
        DEFAULT_DURATION_MINUTES,
      quantity: item.quantity,
    })),
  ) ?? DEFAULT_DURATION_MINUTES;

const getStatus = (
  random: RandomInterface,
  plan: JobPlanInterface,
  isUnderWay: boolean,
): JobStatusType => {
  if (plan.day < 0) {
    return plan.isCancelled ? 'cancelled' : 'completed';
  }

  // Today's first jobs are under way and nothing is finished yet, so every card can be moved.
  if (plan.day === 0) {
    return isUnderWay ? 'in_progress' : 'scheduled';
  }

  return random.chance(0.2) ? 'new' : 'scheduled';
};

const getPriority = (random: RandomInterface): JobPriorityType => {
  const value = random.next();

  if (value < 0.25) {
    return 'low';
  }

  return value < 0.8 ? 'medium' : 'high';
};

const buildStatusHistory = (
  random: RandomInterface,
  status: JobStatusType,
  day: number,
  startMinute: number,
  durationMinutes: number,
): StatusHistoryEntrySeedInterface[] => {
  const startAt = day * MINUTES_PER_DAY + startMinute;
  // Booked 2–15 working days ahead, at the latest yesterday, in office hours.
  const createdDay = Math.min(day - random.int(2, 15), -random.int(1, 3));
  const createdAt = createdDay * MINUTES_PER_DAY + random.int(8 * 60, 17 * 60);
  const history: StatusHistoryEntrySeedInterface[] = [{ status: 'new', minute: createdAt }];

  if (status === 'new') {
    return history;
  }

  // Office schedules a job shortly after it is created, within the same working day.
  const scheduledAt = createdAt + random.int(15, 180);

  if (status === 'cancelled') {
    history.push({ status: 'scheduled', minute: scheduledAt });
    history.push({
      status: 'cancelled',
      // In office hours of a day between the booking and the job, at the latest the day before.
      minute:
        Math.min(createdDay + random.int(1, 5), day - 1) * MINUTES_PER_DAY +
        random.int(8 * 60, 17 * 60),
    });

    return history;
  }

  history.push({ status: 'scheduled', minute: scheduledAt });

  if (status === 'scheduled') {
    return history;
  }

  history.push({ status: 'in_progress', minute: startAt + random.int(-5, 15) });

  if (status === 'completed') {
    history.push({ status: 'completed', minute: startAt + durationMinutes + random.int(-15, 30) });
  }

  return history;
};

/** Gives every job a crew that usually does such work and the first time it is free that day. */
const assignSlots = (random: RandomInterface, plans: JobPlanInterface[]): JobSlotInterface[] => {
  const crewNextStart = new Map<string, number>();

  return plans.map((plan) => {
    const { day, service, lineItems } = plan;
    const durationMinutes = getDuration(lineItems);
    const candidateCrewIds = [...CATEGORY_CREWS[service.category], ...CREWS.map((crew) => crew.id)];
    let crewId = candidateCrewIds[0] ?? CREWS[0]?.id ?? '';
    let startMinute = WORK_DAY_START;

    for (const candidateId of candidateCrewIds) {
      const nextStart =
        crewNextStart.get(`${day}:${candidateId}`) ?? WORK_DAY_START + random.int(0, 1) * 30;

      if (nextStart + durationMinutes <= WORK_DAY_END) {
        crewId = candidateId;
        startMinute = nextStart;
        break;
      }
    }

    crewNextStart.set(
      `${day}:${crewId}`,
      Math.ceil((startMinute + durationMinutes + TRAVEL_MINUTES) / 30) * 30,
    );

    return { plan, crewId, startMinute, durationMinutes };
  });
};

/** Today's earliest jobs, one per crew. */
const getSlotsUnderWay = (slots: JobSlotInterface[]): JobSlotInterface[] =>
  slots
    .filter((slot) => slot.plan.day === 0 && slot.startMinute < FIRST_JOBS_END)
    .sort((first, second) => first.startMinute - second.startMinute)
    .filter(
      (slot, index, today) => today.findIndex((item) => item.crewId === slot.crewId) === index,
    )
    .slice(0, MAX_JOBS_UNDER_WAY);

export const buildJobs = (context: JobsContextInterface): JobSeedInterface[] => {
  const { random } = context;
  const slots = assignSlots(random, buildJobPlans(context));
  const slotsUnderWay = getSlotsUnderWay(slots);

  const drafts = slots.map((slot) => {
    const { plan, crewId, startMinute, durationMinutes } = slot;
    const { day, service, client, property, lineItems, totalCents } = plan;
    const status = getStatus(random, plan, slotsUnderWay.includes(slot));
    const statusHistory = buildStatusHistory(random, status, day, startMinute, durationMinutes);
    const lastEntry = statusHistory[statusHistory.length - 1];
    const createdMinute = statusHistory[0]?.minute ?? 0;

    return {
      clientId: client.id,
      propertyId: property.id,
      crewId: status === 'new' ? null : crewId,
      title: service.name,
      scheduledDay: day,
      startTime: formatTime(startMinute),
      durationMinutes,
      status,
      priority: getPriority(random),
      lineItems,
      totalCents,
      notes: random.pick(JOB_NOTES),
      statusHistory,
      createdMinute,
      updatedMinute: lastEntry?.minute ?? createdMinute,
    };
  });

  // Job numbers follow creation order, like a real sequence would.
  return [...drafts]
    .sort((first, second) => first.createdMinute - second.createdMinute)
    .map((draft, index) => ({
      id: `job_${padNumber(index + 1, 4)}`,
      number: FIRST_JOB_NUMBER + index,
      ...draft,
    }));
};
