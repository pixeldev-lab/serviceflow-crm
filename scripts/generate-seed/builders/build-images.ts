import type { JobPhotoInterface, JobPhotosInterface } from '../../../shared/types/index.ts';
import { toImagePath, toThumbnailPath } from '../../download-images/helpers.ts';
import { JOB_PHOTOS_MAX_AGE_DAYS, SERVICES } from '../constants.ts';
import type { ClientSeedInterface, JobSeedInterface, PropertySeedInterface } from '../types.ts';

/** Photo pools in public/images (see scripts/download-images); properties reuse them in turn. */
const HOUSE_PHOTO_COUNT = 5;
const COMMERCIAL_PHOTO_COUNT = 3;

const toKebabCase = (value: string) => value.replaceAll('_', '-');

/** `svc_lawn_mowing` → `/images/services/lawn-mowing.webp`. */
export const getServiceImage = (serviceId: string) =>
  toImagePath('services', toKebabCase(serviceId.replace(/^svc_/, '')));

/**
 * Property id → photo. Assigned in turn per client type (no random calls, so the rest of the
 * generated data does not change when photos change).
 */
export const buildPropertyPhotos = (
  clients: ClientSeedInterface[],
  properties: PropertySeedInterface[],
) => {
  const clientTypes = new Map(clients.map((client) => [client.id, client.type]));
  const counters = { residential: 0, commercial: 0 };

  return new Map(
    properties.map((property) => {
      const type = clientTypes.get(property.clientId) ?? 'residential';
      const index = counters[type];
      counters[type] += 1;
      const name =
        type === 'commercial'
          ? `commercial-${(index % COMMERCIAL_PHOTO_COUNT) + 1}`
          : `house-${(index % HOUSE_PHOTO_COUNT) + 1}`;

      return [property.id, toImagePath('properties', name)];
    }),
  );
};

/**
 * Before/after photos by the category of the job's first service: recent completed jobs get both,
 * jobs in progress only "before"; older and open jobs have none.
 */
const toJobPhoto = (name: string): JobPhotoInterface => ({
  id: name,
  src: toImagePath('jobs', name),
  thumb: toThumbnailPath('jobs', name),
});

export const getJobPhotos = (job: JobSeedInterface): JobPhotosInterface => {
  const category = SERVICES.find((service) => service.id === job.lineItems[0]?.serviceId)?.category;
  const isRecent = job.scheduledDay >= -JOB_PHOTOS_MAX_AGE_DAYS;

  if (!category || !isRecent || (job.status !== 'completed' && job.status !== 'in_progress')) {
    return { before: [], after: [] };
  }

  const prefix = toKebabCase(category);

  return {
    before: [toJobPhoto(`${prefix}-before`)],
    after: job.status === 'completed' ? [toJobPhoto(`${prefix}-after`)] : [],
  };
};
