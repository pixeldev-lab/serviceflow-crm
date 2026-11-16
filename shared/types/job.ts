import type { JobPriorityType, JobStatusType } from './enums.ts';
import type { LineItemInterface } from './line-item.ts';

export interface JobStatusHistoryEntryInterface {
  status: JobStatusType;
  /** ISO datetime (UTC). */
  at: string;
}

export interface JobPhotosInterface {
  before: string[];
  after: string[];
}

export interface JobInterface {
  id: string;
  number: number;
  clientId: string;
  propertyId: string;
  crewId: string | null;
  title: string;
  /** YYYY-MM-DD. */
  scheduledDate: string;
  /** HH:MM, 24-hour. */
  startTime: string;
  durationMinutes: number;
  status: JobStatusType;
  priority: JobPriorityType;
  lineItems: LineItemInterface[];
  totalCents: number;
  notes: string;
  photos: JobPhotosInterface;
  statusHistory: JobStatusHistoryEntryInterface[];
  createdAt: string;
  updatedAt: string;
}
