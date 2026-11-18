import type { JobPriorityType, JobStatusType } from '../../../shared/types/index.ts';
import {
  ADD_ON_SERVICE_IDS,
  CATEGORY_CREWS,
  CREWS,
  FUTURE_DAYS,
  JOB_NOTES,
  MINUTES_PER_DAY,
  PAST_DAYS,
  SERVICES,
  TARGET_COUNTS,
} from '../constants.ts';
import { formatTime, getDateForDay, padNumber } from '../helpers.ts';
import type {
  ClientSeedInterface,
  JobSeedInterface,
  LineItemSeedInterface,
  PropertySeedInterface,
  RandomInterface,
  ServiceSeedInterface,
  StatusHistoryEntrySeedInterface,
} from '../types.ts';

const WORK_DAY_START = 7 * 60 + 30;
const WORK_DAY_END = 17 * 60 + 30;
const TRAVEL_MINUTES = 30;
const FIRST_JOB_NUMBER = 1001;
const TODAY_JOBS = 4;
/** The next week always has open work, so the schedule's current week is never mostly done. */
const UPCOMING_DAYS = 7;
const UPCOMING_JOBS_PER_DAY = 3;
/** Commercial sites are larger: line item quantities are multiplied within this range. */
const COMMERCIAL_SCALE: [number, number] = [2, 4];

interface JobsContextInterface {
  random: RandomInterface;
  today: Date;
  clients: ClientSeedInterface[];
  properties: PropertySeedInterface[];
}

type SeasonalWeightType = (service: ServiceSeedInterface) => number;

const pickWeighted = <T>(
  random: RandomInterface,
  items: readonly T[],
  getWeight: (item: T) => number,
): T => {
  const total = items.reduce((sum, item) => sum + getWeight(item), 0);
  let threshold = random.next() * total;

  for (const item of items) {
    threshold -= getWeight(item);

    if (threshold <= 0) {
      return item;
    }
  }

  return random.pick(items);
};

const getSeasonalWeight =
  (month: number): SeasonalWeightType =>
  (service) =>
    service.seasonality[month] ?? 1;

/** Relative number of jobs per day: seasonality, weekdays and slow business growth. */
const getDayWeight = (today: Date, day: number): number => {
  const date = getDateForDay(today, day);
  const weekday = date.getUTCDay();

  if (weekday === 0) {
    return 0;
  }

  const month = date.getUTCMonth();
  const seasonality =
    SERVICES.reduce((sum, service) => sum + (service.seasonality[month] ?? 1), 0) / SERVICES.length;
  const growth = 0.8 + (0.4 * (day + PAST_DAYS)) / (PAST_DAYS + FUTURE_DAYS);
  const weekdayFactor = weekday === 6 ? 0.35 : 1;
  const futureFactor = day > 0 ? 1.5 : 1;

  return seasonality * growth * weekdayFactor * futureFactor;
};

const buildLineItems = (
  random: RandomInterface,
  mainService: ServiceSeedInterface,
  isCommercial: boolean,
): LineItemSeedInterface[] => {
  const scale = isCommercial ? random.int(COMMERCIAL_SCALE[0], COMMERCIAL_SCALE[1]) : 1;
  const services = [mainService];

  if (random.chance(0.35)) {
    const addOnId = random.pick(ADD_ON_SERVICE_IDS.filter((id) => id !== mainService.id));
    const addOn = SERVICES.find((service) => service.id === addOnId);

    if (addOn) {
      services.push(addOn);
    }
  }

  return services.map((service) => ({
    serviceId: service.id,
    name: service.name,
    unit: service.unit,
    quantity: random.int(service.quantity[0], service.quantity[1]) * scale,
    unitPriceCents: service.unitPriceCents,
  }));
};

const getDuration = (lineItems: LineItemSeedInterface[]): number => {
  const minutes = lineItems.reduce((sum, item) => {
    const service = SERVICES.find((candidate) => candidate.id === item.serviceId);
    const base = service?.durationMinutes ?? 60;

    return sum + base + Math.max(0, item.quantity - 1) * Math.round(base / 6);
  }, 0);

  return Math.min(Math.ceil(minutes / 30) * 30, 8 * 60);
};

const getStatus = (random: RandomInterface, day: number, startMinute: number): JobStatusType => {
  if (day < 0) {
    return random.chance(0.07) ? 'cancelled' : 'completed';
  }

  // Today's first jobs are under way and nothing is finished yet, so every card can be moved.
  if (day === 0) {
    return startMinute < 9 * 60 ? 'in_progress' : 'scheduled';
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
  const leadDays = random.int(3, 21);
  const createdAt = Math.min(
    (day - leadDays) * MINUTES_PER_DAY + random.int(8 * 60, 17 * 60),
    -random.int(60, 3 * MINUTES_PER_DAY),
  );
  const history: StatusHistoryEntrySeedInterface[] = [{ status: 'new', minute: createdAt }];

  if (status === 'new') {
    return history;
  }

  // Office schedules a job shortly after it is created, within the same working day.
  const scheduledAt = Math.min(createdAt + random.int(15, 180), startAt - 60, -30);

  if (status === 'cancelled') {
    history.push({ status: 'scheduled', minute: scheduledAt });
    history.push({
      status: 'cancelled',
      minute: Math.max(
        scheduledAt + 30,
        Math.min(scheduledAt + random.int(60, 5 * MINUTES_PER_DAY), startAt - 120),
      ),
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

export const buildJobs = (context: JobsContextInterface): JobSeedInterface[] => {
  const { random, today, clients, properties } = context;
  const days = Array.from({ length: PAST_DAYS + FUTURE_DAYS + 1 }, (_, index) => index - PAST_DAYS);
  const crewNextStart = new Map<string, number>();
  const commercialClientIds = new Set(
    clients.filter((client) => client.type === 'commercial').map((client) => client.id),
  );

  // Today and the next days always have work, whatever weekday the template is cloned on.
  const fixedDays = [
    ...Array.from({ length: TODAY_JOBS }, () => 0),
    ...Array.from(
      { length: UPCOMING_DAYS * UPCOMING_JOBS_PER_DAY },
      (_, index) => Math.floor(index / UPCOMING_JOBS_PER_DAY) + 1,
    ),
  ];
  const sampledDays = Array.from({ length: TARGET_COUNTS.jobs - fixedDays.length }, () =>
    pickWeighted(random, days, (day) => getDayWeight(today, day)),
  );
  const jobDays = [...sampledDays, ...fixedDays].sort((first, second) => first - second);

  const drafts = jobDays.map((day) => {
    const month = getDateForDay(today, day).getUTCMonth();
    const mainService = pickWeighted(random, SERVICES, getSeasonalWeight(month));
    const client = pickWeighted(random, clients, (candidate) =>
      commercialClientIds.has(candidate.id) ? 2.5 : 1,
    );
    const clientProperties = properties.filter((property) => property.clientId === client.id);
    const property = random.pick(clientProperties);
    const lineItems = buildLineItems(random, mainService, commercialClientIds.has(client.id));
    const durationMinutes = getDuration(lineItems);

    const candidateCrewIds = [
      ...CATEGORY_CREWS[mainService.category],
      ...CREWS.map((crew) => crew.id),
    ];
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

    const status = getStatus(random, day, startMinute);
    const statusHistory = buildStatusHistory(random, status, day, startMinute, durationMinutes);
    const lastEntry = statusHistory[statusHistory.length - 1];
    const createdMinute = statusHistory[0]?.minute ?? 0;

    return {
      clientId: client.id,
      propertyId: property.id,
      crewId: status === 'new' ? null : crewId,
      title: mainService.name,
      scheduledDay: day,
      startTime: formatTime(startMinute),
      durationMinutes,
      status,
      priority: getPriority(random),
      lineItems,
      totalCents: lineItems.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0),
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
