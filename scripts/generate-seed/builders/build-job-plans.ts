import {
  ADD_ON_SERVICE_IDS,
  CANCELLED_SHARE,
  GROWTH_END_SHARE,
  GROWTH_START_SHARE,
  GROWTH_WEEKS,
  LEVEL_JOBS_WEEKS,
  MAX_JOB_TOTAL_CENTS,
  PAST_WEEKS,
  SEASON_JOBS_SHARE,
  SEASON_REVENUE_SHARE,
  SERVICES,
  TARGET_COUNTS,
  TODAY_JOBS,
  UPCOMING_JOBS_PER_DAY,
  WEEK_PLAN_ATTEMPTS,
  WEEK_REVENUE_CENTS,
  WORKING_DAYS_PER_WEEK,
} from '../constants.ts';
import { generateUniqueBy, getWorkingDate } from '../helpers.ts';
import type {
  JobPlanInterface,
  JobsContextInterface,
  LineItemSeedInterface,
  RandomInterface,
  ServiceSeedInterface,
  WeightGetterType,
} from '../types.ts';

/** Commercial sites are larger: line item quantities are multiplied within this range. */
const COMMERCIAL_SCALE: [number, number] = [2, 4];
const COMMERCIAL_CLIENT_WEIGHT = 2.5;
const ADD_ON_SHARE = 0.35;
/**
 * The business grows slowly: weight of the newest week over the oldest one, before the season
 * shares soften it.
 */
const GROWTH = 0.4;

const pickWeighted = <T>(
  random: RandomInterface,
  items: readonly T[],
  getWeight: WeightGetterType<T>,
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

const getTotalCents = (lineItems: LineItemSeedInterface[]): number =>
  lineItems.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);

const buildLineItems = (
  random: RandomInterface,
  mainService: ServiceSeedInterface,
  isCommercial: boolean,
): LineItemSeedInterface[] => {
  const scale = isCommercial ? random.int(COMMERCIAL_SCALE[0], COMMERCIAL_SCALE[1]) : 1;
  const services = [mainService];

  if (random.chance(ADD_ON_SHARE)) {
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

const buildJobPlan = (context: JobsContextInterface, day: number): JobPlanInterface => {
  const { random, today, clients, properties } = context;
  const month = getWorkingDate(today, day).getUTCMonth();
  const service = pickWeighted(random, SERVICES, (item) => item.seasonality[month] ?? 1);
  const client = pickWeighted(random, clients, (item) =>
    item.type === 'commercial' ? COMMERCIAL_CLIENT_WEIGHT : 1,
  );
  const property = random.pick(properties.filter((item) => item.clientId === client.id));
  const lineItems = buildLineItems(random, service, client.type === 'commercial');
  const totalCents = getTotalCents(lineItems);

  return totalCents > MAX_JOB_TOTAL_CENTS
    ? buildJobPlan(context, day)
    : { day, service, client, property, lineItems, totalCents, isCancelled: false };
};

/** Relative amount of work in a past week (1 = the oldest of `PAST_WEEKS`): season and growth. */
const getWeekWeight = (today: Date, week: number): number => {
  const month = getWorkingDate(today, getFirstDay(week)).getUTCMonth();
  const season =
    SERVICES.reduce((sum, service) => sum + (service.seasonality[month] ?? 1), 0) / SERVICES.length;

  return season * (1 + (GROWTH * week) / PAST_WEEKS);
};

const getFirstDay = (week: number): number => (week - PAST_WEEKS - 1) * WORKING_DAYS_PER_WEEK;

/** Share of the weekly revenue in a past week (1 = the oldest): level, then the recent climb. */
const getGrowthShare = (week: number): number => {
  const climbedWeeks = Math.max(0, week - (PAST_WEEKS - GROWTH_WEEKS));

  return (
    GROWTH_START_SHARE + (GROWTH_END_SHARE - GROWTH_START_SHARE) * (climbedWeeks / GROWTH_WEEKS)
  );
};

/** Splits `count` jobs over the weeks by weight; the rounding is carried over to the next week. */
const splitByWeight = (count: number, weights: number[]): number[] => {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let weightBefore = 0;

  return weights.map((weight) => {
    const start = Math.round((count * weightBefore) / total);
    weightBefore += weight;

    return Math.round((count * weightBefore) / total) - start;
  });
};

/** A week of finished work: the random set of jobs whose completed total is closest to target. */
const buildWeekPlans = (
  context: JobsContextInterface,
  firstDay: number,
  count: number,
  targetCents: number,
): JobPlanInterface[] => {
  const { random } = context;
  // Two slots per day, so the work is spread over the week but not one job every day.
  const slots = Array.from(
    { length: Math.max(WORKING_DAYS_PER_WEEK * 2, count) },
    (_, index) => firstDay + (index % WORKING_DAYS_PER_WEEK),
  );
  const days = random.pickMany(slots, count);
  const cancelled = days.map(() => random.chance(CANCELLED_SHARE));
  let bestPlans: JobPlanInterface[] = [];
  let bestDifference = Infinity;

  for (let attempt = 0; attempt < WEEK_PLAN_ATTEMPTS; attempt += 1) {
    const plans = days.map((day, index) => ({
      ...buildJobPlan(context, day),
      isCancelled: cancelled[index] ?? false,
    }));
    const completedCents = plans.reduce(
      (sum, plan) => sum + (plan.isCancelled ? 0 : plan.totalCents),
      0,
    );
    const difference = Math.abs(completedCents - targetCents);

    if (difference < bestDifference) {
      bestPlans = plans;
      bestDifference = difference;
    }
  }

  return bestPlans;
};

/** Open work: no client has two jobs on the same day. */
const buildOpenPlans = (context: JobsContextInterface, days: number[]): JobPlanInterface[] => {
  const usedClientDays = new Set<string>();

  return days.map((day) =>
    generateUniqueBy(
      usedClientDays,
      () => buildJobPlan(context, day),
      (plan) => `${plan.day}:${plan.client.id}`,
    ),
  );
};

/** Every job of the template in date order: level weeks of past work, then today and two weeks. */
export const buildJobPlans = (context: JobsContextInterface): JobPlanInterface[] => {
  const { today } = context;
  const openDays = [
    ...Array.from({ length: TODAY_JOBS }, () => 0),
    ...UPCOMING_JOBS_PER_DAY.flatMap((count, index) =>
      Array.from({ length: count }, () => index + 1),
    ),
  ];
  const weights = Array.from({ length: PAST_WEEKS }, (_, index) => getWeekWeight(today, index + 1));
  const averageWeight = weights.reduce((sum, weight) => sum + weight, 0) / PAST_WEEKS;
  const soften = (weight: number, share: number) => 1 + share * (weight / averageWeight - 1);
  const counts = splitByWeight(
    TARGET_COUNTS.jobs - openDays.length,
    weights.map((weight, index) =>
      index >= PAST_WEEKS - LEVEL_JOBS_WEEKS ? 1 : soften(weight, SEASON_JOBS_SHARE),
    ),
  );

  const pastPlans = counts.flatMap((count, index) =>
    buildWeekPlans(
      context,
      getFirstDay(index + 1),
      count,
      Math.round(
        WEEK_REVENUE_CENTS *
          soften(weights[index] ?? averageWeight, SEASON_REVENUE_SHARE) *
          getGrowthShare(index + 1),
      ),
    ),
  );

  return [
    ...pastPlans.sort((first, second) => first.day - second.day),
    ...buildOpenPlans(context, openDays),
  ];
};
