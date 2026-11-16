import type { ClientTypeType } from './enums.ts';

export interface PropertyInterface {
  id: string;
  clientId: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  areaSqft: number;
  photo: string | null;
}

export interface ClientInterface {
  id: string;
  name: string;
  type: ClientTypeType;
  contactName: string;
  email: string;
  phone: string;
  tags: string[];
  notes: string;
  createdAt: string;
}
