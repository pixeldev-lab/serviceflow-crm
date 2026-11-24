export interface SingleEarlyStartInterface {
  jobNumber: number;
  scheduledDate: string;
}

export interface BulkEarlyStartInterface {
  /** Selected jobs of any status; only the scheduled ones are started. */
  jobCount: number;
  /** Scheduled jobs of a later day among them. */
  earlyCount: number;
}

/** One job, or the jobs selected for a bulk action. */
export type EarlyStartType = SingleEarlyStartInterface | BulkEarlyStartInterface;

/** Resolves true when the user chose to start. */
export type ConfirmEarlyStartType = (start: EarlyStartType) => Promise<boolean>;

export interface EarlyStartDialogInterface {
  title: string;
  content: string;
  okText: string;
  cancelText: string;
}
