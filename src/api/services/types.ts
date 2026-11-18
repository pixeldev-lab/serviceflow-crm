import type { ServiceInputType } from '@shared/schemas';

export interface SaveServiceVariablesInterface {
  /** Absent when creating a service. */
  serviceId?: string;
  input: ServiceInputType;
}
