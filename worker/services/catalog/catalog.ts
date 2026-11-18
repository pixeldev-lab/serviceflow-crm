import type { ServiceInputType } from '@shared/schemas';
import type { ServiceInterface } from '@shared/types';

import { ApiError, createId } from '../../helpers';
import {
  GET_SERVICE_SQL,
  INSERT_SERVICE_SQL,
  LIST_SERVICES_SQL,
  SERVICE_NAME_TAKEN_SQL,
  UPDATE_SERVICE_SQL,
} from './constants';
import { toService } from './helpers';
import type { ServiceRowInterface } from './types';

const nameTakenError = () =>
  new ApiError('VALIDATION_ERROR', 'Some fields are invalid.', [
    { path: 'name', message: 'A service with this name already exists' },
  ]);

const toServiceBindings = (input: ServiceInputType) => [
  input.name,
  input.category,
  input.description,
  input.unit,
  input.unitPriceCents,
  input.durationMinutes,
  input.isActive ? 1 : 0,
];

const assertNameIsFree = async (
  db: D1Database,
  workspaceId: string,
  name: string,
  serviceId: string,
) => {
  const taken = await db.prepare(SERVICE_NAME_TAKEN_SQL).bind(workspaceId, name, serviceId).first();

  if (taken) {
    throw nameTakenError();
  }
};

export const listServices = async (
  db: D1Database,
  workspaceId: string,
  includeInactive: boolean,
): Promise<ServiceInterface[]> => {
  const { results } = await db
    .prepare(LIST_SERVICES_SQL)
    .bind(workspaceId, includeInactive ? 1 : 0)
    .all<ServiceRowInterface>();

  return results.map(toService);
};

export const createService = async (
  db: D1Database,
  workspaceId: string,
  input: ServiceInputType,
): Promise<ServiceInterface> => {
  const serviceId = createId('svc');

  await assertNameIsFree(db, workspaceId, input.name, serviceId);

  const [, selectResult] = await db.batch<unknown>([
    db.prepare(INSERT_SERVICE_SQL).bind(workspaceId, serviceId, ...toServiceBindings(input)),
    db.prepare(GET_SERVICE_SQL).bind(workspaceId, serviceId),
  ]);

  return toService(selectResult?.results[0] as ServiceRowInterface);
};

/** Updates the catalog entry only: names and prices already on jobs and invoices stay. */
export const updateService = async (
  db: D1Database,
  workspaceId: string,
  serviceId: string,
  input: ServiceInputType,
): Promise<ServiceInterface> => {
  const existing = await db.prepare(GET_SERVICE_SQL).bind(workspaceId, serviceId).first();

  if (!existing) {
    throw new ApiError('NOT_FOUND', 'Service not found.');
  }

  await assertNameIsFree(db, workspaceId, input.name, serviceId);

  const [, selectResult] = await db.batch<unknown>([
    db.prepare(UPDATE_SERVICE_SQL).bind(workspaceId, serviceId, ...toServiceBindings(input)),
    db.prepare(GET_SERVICE_SQL).bind(workspaceId, serviceId),
  ]);

  return toService(selectResult?.results[0] as ServiceRowInterface);
};
