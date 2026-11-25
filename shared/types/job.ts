import type { PropertyInterface } from './client.ts';
import type { ClientTypeType, InvoiceStatusType, JobPriorityType, JobStatusType } from './enums.ts';
import type { LineItemInterface } from './line-item.ts';
import type { CrewInterface } from './team.ts';

export interface JobStatusHistoryEntryInterface {
  status: JobStatusType;
  /** ISO datetime (UTC). */
  at: string;
}

/** A job photo: a demo file in /images/jobs or an upload served by /api/photos. */
export interface JobPhotoInterface {
  /** Unique inside the job; uploads have `pho_…` ids. */
  id: string;
  /** Full-size image (opened in the preview). */
  src: string;
  /** Small copy shown in the photo card. */
  thumb: string;
}

export interface JobPhotosInterface {
  before: JobPhotoInterface[];
  after: JobPhotoInterface[];
}

/** Why a photo cannot be added to a job's group. */
export type JobPhotoAddErrorType = 'cancelled' | 'not_started' | 'job_full' | 'workspace_full';

/** Why a job cannot be moved on the schedule. */
export type JobMoveErrorType = 'locked' | 'needs_crew';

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

export interface JobListItemInterface extends JobInterface {
  clientName: string;
  clientType: ClientTypeType;
  propertyLabel: string;
  propertyCity: string;
  crewName: string | null;
  crewColor: string | null;
  invoiceId: string | null;
}

export interface JobClientSummaryInterface {
  id: string;
  name: string;
  type: ClientTypeType;
  contactName: string;
  email: string;
  phone: string;
}

export interface JobInvoiceSummaryInterface {
  id: string;
  number: string;
  status: InvoiceStatusType;
  totalCents: number;
  dueDate: string;
}

export interface JobDetailsInterface {
  job: JobInterface;
  client: JobClientSummaryInterface;
  property: PropertyInterface;
  crew: CrewInterface | null;
  invoice: JobInvoiceSummaryInterface | null;
}

export interface BulkJobsSkippedInterface {
  id: string;
  number: number;
  reason: string;
}

export interface BulkJobsResultInterface {
  updatedCount: number;
  /** New jobs that became scheduled because they got a crew. */
  scheduledCount: number;
  skipped: BulkJobsSkippedInterface[];
}
