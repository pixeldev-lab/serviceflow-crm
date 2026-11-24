import type {
  CommercialClientSeedInterface,
  CompanyProfileSeedInterface,
  CrewMemberSeedInterface,
  CrewSeedInterface,
  ServiceSeedInterface,
} from './types.ts';

export const RANDOM_SEED = 20261116;

export const OUTPUT_FILE = '.wrangler/seed/template.sql';

export const MINUTES_PER_DAY = 24 * 60;

/**
 * All day offsets in the template are working days (Mon–Fri) from today; the Worker turns them
 * into dates when it clones the template (worker/services/workspace/template-dates.ts).
 */
export const WORKING_DAYS_PER_WEEK = 5;

/**
 * Template window: 29 weeks back (the six months of the revenue chart plus the time until the
 * first of them are paid) and two weeks ahead.
 */
export const PAST_WEEKS = 29;

/** Completed and in-progress jobs of the last N working days (2 months) have before/after photos. */
export const JOB_PHOTOS_MAX_AGE_DAYS = 43;

/** Jobs of today and of each of the next working days; the rest of the jobs are in the past. */
export const TODAY_JOBS = 4;
export const UPCOMING_JOBS_PER_DAY = [4, 4, 4, 4, 4, 3, 3, 3, 3, 3] as const;

export const TARGET_COUNTS = {
  residentialClients: 30,
  commercialClients: 10,
  jobs: 180,
  activities: 30,
} as const;

/** Completed work of an average week before tax: $20–30k of payments per month. */
export const WEEK_REVENUE_CENTS = 560_000;

/** How much a busy or slow season moves the weekly jobs and revenue (0 = not at all). */
export const SEASON_JOBS_SHARE = 0.5;
export const SEASON_REVENUE_SHARE = 0.1;

/** One job never makes a month on its own. */
export const MAX_JOB_TOTAL_CENTS = 350_000;

/** Recent weeks with the same number of jobs, so the average job value follows the revenue. */
export const LEVEL_JOBS_WEEKS = 13;

/**
 * The revenue climbs over the newest weeks (shares of `WEEK_REVENUE_CENTS`), so the dashboard's
 * comparisons with the month before show growth.
 */
export const GROWTH_WEEKS = 9;
export const GROWTH_START_SHARE = 0.95;
export const GROWTH_END_SHARE = 1.15;

/** Random sets of jobs tried per week; the one closest to the weekly revenue is kept. */
export const WEEK_PLAN_ATTEMPTS = 60;

/** Random work histories tried; the one with the best dashboard comparisons is kept. */
export const WORK_ATTEMPTS = 150;

/** Dashboard visits that rate a work history: every day of a year from today. */
export const RATED_VISIT_DAYS = 365;

/** In the first days of a month the revenue comparison has only a few payments. */
export const RATED_FROM_DAY_OF_MONTH = 5;

/** A growth below the minimum hardly shows, one above the maximum looks made up. */
export const MIN_GROWTH = 0.03;
export const MAX_REVENUE_GROWTH = 0.4;
export const MAX_JOB_VALUE_GROWTH = 0.15;

/** Full months before the last one that it is compared with, as the revenue chart shows them. */
export const COMPARED_MONTHS = 4;

/** Overdue invoices a visitor finds on the day the template is generated. */
export const MIN_OVERDUE_INVOICES = 4;
export const MAX_OVERDUE_INVOICES = 8;

/** Days of the average job value window, as in the Worker's dashboard service. */
export const AVERAGE_JOB_VALUE_DAYS = 30;

export const CANCELLED_SHARE = 0.07;

/** Rows per INSERT statement, keeps statements small for remote D1 imports. */
export const INSERT_CHUNK_SIZE = 25;

export const COMPANY_PROFILE: CompanyProfileSeedInterface = {
  name: 'GreenLeaf Landscaping',
  email: 'office@greenleaf.example',
  phone: '(512) 555-0142',
  website: 'greenleaf.example',
  address: '2140 Brushy Creek Rd, Round Rock, TX 78664',
  taxRateBps: 825,
  paymentTermsDays: 14,
};

export const CREWS: CrewSeedInterface[] = [
  { id: 'crew_oak', name: 'Oak Crew', color: '#5d8a34' },
  { id: 'crew_cedar', name: 'Cedar Crew', color: '#3b7a8a' },
  { id: 'crew_maple', name: 'Maple Crew', color: '#c18a2c' },
];

export const CREW_MEMBERS: CrewMemberSeedInterface[] = [
  {
    id: 'mem_01',
    crewId: 'crew_oak',
    name: 'Diego Ramirez',
    role: 'Crew Lead',
    skills: ['Lawn care', 'Planting', 'Edging'],
    color: '#5d8a34',
  },
  {
    id: 'mem_02',
    crewId: 'crew_oak',
    name: 'Hannah Brooks',
    role: 'Landscaper',
    skills: ['Lawn care', 'Mulching', 'Flower beds'],
    color: '#7ba653',
  },
  {
    id: 'mem_03',
    crewId: 'crew_oak',
    name: 'Jalen Carter',
    role: 'Landscaper',
    skills: ['Mowing', 'Edging', 'Leaf removal'],
    color: '#4a7a2c',
  },
  {
    id: 'mem_04',
    crewId: 'crew_cedar',
    name: 'Priya Natarajan',
    role: 'Crew Lead',
    skills: ['Irrigation', 'Drip systems', 'Controllers'],
    color: '#3b7a8a',
  },
  {
    id: 'mem_05',
    crewId: 'crew_cedar',
    name: 'Tom Walsh',
    role: 'Irrigation Technician',
    skills: ['Irrigation', 'Sprinkler repair', 'Winterization'],
    color: '#5a9cad',
  },
  {
    id: 'mem_06',
    crewId: 'crew_cedar',
    name: 'Sofia Alvarez',
    role: 'Landscaper',
    skills: ['Planting', 'Sod installation', 'Hardscape'],
    color: '#2f6170',
  },
  {
    id: 'mem_07',
    crewId: 'crew_maple',
    name: 'Ben Okafor',
    role: 'Crew Lead',
    skills: ['Tree trimming', 'Stump grinding', 'Certified arborist'],
    color: '#c18a2c',
  },
  {
    id: 'mem_08',
    crewId: 'crew_maple',
    name: 'Marcus Lee',
    role: 'Landscaper',
    skills: ['Hedge shaping', 'Clean-ups', 'Gutter cleaning'],
    color: '#a87420',
  },
];

/** Crews that usually take each service category. */
export const CATEGORY_CREWS: Record<ServiceSeedInterface['category'], string[]> = {
  lawn_care: ['crew_oak', 'crew_oak', 'crew_cedar'],
  planting: ['crew_oak', 'crew_cedar'],
  irrigation: ['crew_cedar'],
  tree_care: ['crew_maple'],
  seasonal: ['crew_maple', 'crew_oak'],
  hardscape: ['crew_cedar', 'crew_maple'],
};

const FLAT = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] as const;
const GROWING_SEASON = [0.3, 0.4, 0.9, 1.3, 1.4, 1.3, 1.1, 1, 1.1, 1.1, 0.7, 0.3] as const;
const SPRING = [0.2, 0.6, 1.6, 1.8, 1.2, 0.6, 0.4, 0.4, 0.6, 0.8, 0.5, 0.2] as const;
const FALL = [0.3, 0.2, 0.3, 0.2, 0.1, 0.1, 0.1, 0.2, 0.6, 1.6, 2, 1.4] as const;
const SUMMER = [0.2, 0.3, 0.6, 1, 1.4, 1.7, 1.8, 1.6, 1.1, 0.7, 0.4, 0.2] as const;
const WINTER = [1.2, 1, 0.6, 0.3, 0.2, 0.2, 0.2, 0.2, 0.4, 0.8, 1.4, 1.5] as const;

export const SERVICES: ServiceSeedInterface[] = [
  {
    id: 'svc_lawn_mowing',
    name: 'Lawn Mowing & Edging',
    category: 'lawn_care',
    description: 'Mowing, edging along walkways and beds, clippings blown off hard surfaces.',
    unit: 'visit',
    unitPriceCents: 8500,
    durationMinutes: 60,
    quantity: [1, 1],
    seasonality: GROWING_SEASON,
  },
  {
    id: 'svc_fertilization',
    name: 'Fertilization Treatment',
    category: 'lawn_care',
    description: 'Slow-release fertilizer matched to the season and grass type.',
    unit: 'visit',
    unitPriceCents: 12500,
    durationMinutes: 45,
    quantity: [1, 1],
    seasonality: SPRING,
  },
  {
    id: 'svc_weed_control',
    name: 'Weed Control',
    category: 'lawn_care',
    description: 'Pre- and post-emergent weed treatment for lawns and beds.',
    unit: 'visit',
    unitPriceCents: 9500,
    durationMinutes: 45,
    quantity: [1, 1],
    seasonality: GROWING_SEASON,
  },
  {
    id: 'svc_aeration',
    name: 'Core Aeration',
    category: 'lawn_care',
    description: 'Core aeration to relieve soil compaction and improve water uptake.',
    unit: 'visit',
    unitPriceCents: 19500,
    durationMinutes: 90,
    quantity: [1, 1],
    seasonality: FALL,
  },
  {
    id: 'svc_overseeding',
    name: 'Overseeding',
    category: 'lawn_care',
    description: 'Seed spread over thin areas after aeration, with starter fertilizer.',
    unit: '1,000 sq ft',
    unitPriceCents: 5500,
    durationMinutes: 60,
    quantity: [3, 8],
    seasonality: FALL,
  },
  {
    id: 'svc_flower_planting',
    name: 'Seasonal Flower Planting',
    category: 'planting',
    description: 'Seasonal color in beds and containers, soil prep included.',
    unit: 'flat',
    unitPriceCents: 6500,
    durationMinutes: 120,
    quantity: [4, 12],
    seasonality: SPRING,
  },
  {
    id: 'svc_shrub_planting',
    name: 'Shrub Planting',
    category: 'planting',
    description: 'Native and adapted shrubs planted with compost and mulch ring.',
    unit: 'shrub',
    unitPriceCents: 7500,
    durationMinutes: 90,
    quantity: [3, 10],
    seasonality: SPRING,
  },
  {
    id: 'svc_mulching',
    name: 'Garden Bed Mulching',
    category: 'planting',
    description: 'Hardwood mulch delivered and spread at 2–3 inches.',
    unit: 'cu yd',
    unitPriceCents: 12500,
    durationMinutes: 90,
    quantity: [2, 8],
    seasonality: SPRING,
  },
  {
    id: 'svc_sod',
    name: 'Sod Installation',
    category: 'planting',
    description: 'Old turf removed, soil graded and new sod rolled in.',
    unit: '100 sq ft',
    unitPriceCents: 21000,
    durationMinutes: 240,
    quantity: [3, 12],
    seasonality: GROWING_SEASON,
  },
  {
    id: 'svc_sprinkler_check',
    name: 'Sprinkler System Check',
    category: 'irrigation',
    description: 'Zone-by-zone inspection, head adjustment and controller schedule review.',
    unit: 'visit',
    unitPriceCents: 12000,
    durationMinutes: 60,
    quantity: [1, 1],
    seasonality: SUMMER,
  },
  {
    id: 'svc_sprinkler_repair',
    name: 'Sprinkler Head Repair',
    category: 'irrigation',
    description: 'Broken or clogged sprinkler heads replaced.',
    unit: 'head',
    unitPriceCents: 4500,
    durationMinutes: 45,
    quantity: [2, 8],
    seasonality: SUMMER,
  },
  {
    id: 'svc_drip_install',
    name: 'Drip Irrigation Install',
    category: 'irrigation',
    description: 'Water-efficient drip lines for beds, with a new controller zone.',
    unit: 'zone',
    unitPriceCents: 48000,
    durationMinutes: 240,
    quantity: [1, 3],
    seasonality: SUMMER,
  },
  {
    id: 'svc_winterization',
    name: 'Irrigation Winterization',
    category: 'irrigation',
    description: 'Backflow and lines protected for the freeze season.',
    unit: 'visit',
    unitPriceCents: 14500,
    durationMinutes: 60,
    quantity: [1, 1],
    seasonality: WINTER,
  },
  {
    id: 'svc_tree_trimming',
    name: 'Tree Trimming',
    category: 'tree_care',
    description: 'Crown cleaning, deadwood removal and clearance pruning.',
    unit: 'tree',
    unitPriceCents: 38000,
    durationMinutes: 120,
    quantity: [1, 4],
    seasonality: WINTER,
  },
  {
    id: 'svc_stump_grinding',
    name: 'Stump Grinding',
    category: 'tree_care',
    description: 'Stump ground below grade, chips cleaned up or left as mulch.',
    unit: 'stump',
    unitPriceCents: 22500,
    durationMinutes: 90,
    quantity: [1, 3],
    seasonality: FLAT,
  },
  {
    id: 'svc_hedge_shaping',
    name: 'Hedge Shaping',
    category: 'tree_care',
    description: 'Hedges and ornamental shrubs shaped, debris hauled away.',
    unit: 'visit',
    unitPriceCents: 19500,
    durationMinutes: 90,
    quantity: [1, 1],
    seasonality: GROWING_SEASON,
  },
  {
    id: 'svc_spring_cleanup',
    name: 'Spring Clean-up',
    category: 'seasonal',
    description: 'Winter debris removed, beds edged and perennials cut back.',
    unit: 'visit',
    unitPriceCents: 42000,
    durationMinutes: 240,
    quantity: [1, 1],
    seasonality: SPRING,
  },
  {
    id: 'svc_leaf_removal',
    name: 'Fall Leaf Removal',
    category: 'seasonal',
    description: 'Leaves cleared from lawn and beds and hauled away.',
    unit: 'visit',
    unitPriceCents: 36000,
    durationMinutes: 180,
    quantity: [1, 1],
    seasonality: FALL,
  },
  {
    id: 'svc_gutter_cleaning',
    name: 'Gutter Cleaning',
    category: 'seasonal',
    description: 'Gutters and downspouts cleared and flushed.',
    unit: 'visit',
    unitPriceCents: 19500,
    durationMinutes: 90,
    quantity: [1, 1],
    seasonality: FALL,
  },
  {
    id: 'svc_paver_repair',
    name: 'Paver Patio Repair',
    category: 'hardscape',
    description: 'Sunken or loose pavers reset, joints refilled with polymeric sand.',
    unit: '100 sq ft',
    unitPriceCents: 42000,
    durationMinutes: 300,
    quantity: [1, 3],
    seasonality: GROWING_SEASON,
  },
];

/** Services sold as add-ons to the main line item of a job. */
export const ADD_ON_SERVICE_IDS = [
  'svc_weed_control',
  'svc_fertilization',
  'svc_mulching',
  'svc_sprinkler_repair',
  'svc_hedge_shaping',
  'svc_gutter_cleaning',
];

export const FIRST_NAMES = [
  'Emily',
  'Michael',
  'Sarah',
  'David',
  'Jessica',
  'Daniel',
  'Laura',
  'Kevin',
  'Rachel',
  'Brian',
  'Olivia',
  'Nathan',
  'Megan',
  'Chris',
  'Amanda',
  'Ryan',
  'Grace',
  'Eric',
  'Natalie',
  'Jason',
  'Chloe',
  'Andrew',
  'Lauren',
  'Patrick',
  'Hailey',
  'Samuel',
  'Victoria',
  'Aaron',
  'Monica',
  'Gabriel',
  'Teresa',
  'Luis',
];

export const LAST_NAMES = [
  'Henderson',
  'Caldwell',
  'Morrison',
  'Patel',
  'Nguyen',
  'Fischer',
  'Delgado',
  'Bennett',
  'Sullivan',
  'Kowalski',
  'Harper',
  'Thornton',
  'Castillo',
  'Whitaker',
  'Gallagher',
  'Simmons',
  'Brennan',
  'Mendoza',
  'Holloway',
  'Park',
  'Lindqvist',
  'Ortega',
  'Chambers',
  'Abernathy',
  'Duarte',
  'Prescott',
  'Yamamoto',
  'Reyes',
  'Fairbanks',
  'Osei',
  'Montgomery',
  'Vaughn',
];

export const COMMERCIAL_CLIENTS: CommercialClientSeedInterface[] = [
  {
    name: 'Riverside Office Park',
    contactName: 'Karen Whitfield',
    propertyLabels: ['Building A', 'Building B'],
  },
  {
    name: 'Willow Creek HOA',
    contactName: 'Greg Masterson',
    propertyLabels: ['Main entrance', 'Clubhouse', 'Pool area'],
  },
  { name: 'Sunset Dental Studio', contactName: 'Dr. Amy Chen', propertyLabels: ['Clinic'] },
  {
    name: 'Oakwood Apartments',
    contactName: 'Luis Ferreira',
    propertyLabels: ['North courtyard', 'South courtyard'],
  },
  { name: 'Bluebonnet Plaza', contactName: 'Tasha Greene', propertyLabels: ['Shopping center'] },
  { name: 'Lakeside Community Church', contactName: 'Paul Jennings', propertyLabels: ['Campus'] },
  {
    name: 'Northgate Business Center',
    contactName: 'Irene Kozlov',
    propertyLabels: ['Front lot', 'Rear lot'],
  },
  { name: 'Harbor View Inn', contactName: 'Mateo Silva', propertyLabels: ['Hotel grounds'] },
  { name: 'Cedar Ridge Montessori', contactName: 'Julia Hart', propertyLabels: ['School campus'] },
  { name: 'Pecan Street Bistro', contactName: 'Omar Haddad', propertyLabels: ['Patio garden'] },
];

export const STREET_NAMES = [
  'Brushy Creek Rd',
  'Sam Bass Rd',
  'Pecan Valley Dr',
  'Live Oak Ln',
  'Bluebonnet Trl',
  'Cypress Bend',
  'Mesquite Cv',
  'Hillcrest Dr',
  'Lakeline Blvd',
  'Whitestone Blvd',
  'Ranch Rd 620',
  'Parmer Ln',
  'Shady Hollow Dr',
  'Wildflower Way',
  'Limestone Ct',
  'Riverbend Dr',
  'Cedar Elm Pass',
  'Arbor Glen Way',
  'Mockingbird Ln',
  'Juniper Ridge',
];

export const CITIES = [
  { city: 'Round Rock', zip: '78664' },
  { city: 'Round Rock', zip: '78681' },
  { city: 'Cedar Park', zip: '78613' },
  { city: 'Georgetown', zip: '78628' },
  { city: 'Pflugerville', zip: '78660' },
  { city: 'Leander', zip: '78641' },
  { city: 'Austin', zip: '78717' },
  { city: 'Austin', zip: '78750' },
] as const;

export const STATE = 'TX';

export const CLIENT_TAGS = [
  'Maintenance plan',
  'VIP',
  'Referral',
  'Pets on site',
  'Gate code',
  'Prefers email',
] as const;

export const CLIENT_NOTES = [
  'Prefers morning visits. Side gate code is on file.',
  'Friendly dog in the backyard — please close the gate.',
  'Interested in a drip irrigation upgrade next spring.',
  'Pay by card on file. Send invoices by email only.',
  'Park on the street; the driveway is shared with a neighbor.',
  'Asked for organic fertilizer only.',
  '',
  '',
  '',
  '',
];

export const JOB_NOTES = [
  'Customer asked to keep clippings out of the flower beds.',
  'Check the back corner zone — reported dry spots.',
  'Gate code provided by phone. Call on arrival.',
  'Bring the small mower — narrow side yard.',
  'Haul away all debris.',
  'Customer will be home after 2 pm.',
  '',
  '',
  '',
];
