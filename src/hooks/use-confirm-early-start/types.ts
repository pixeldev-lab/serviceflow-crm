export interface EarlyStartInterface {
  jobNumber: number;
  scheduledDate: string;
}

/** Resolves true when the user chose to start. */
export type ConfirmEarlyStartType = (job: EarlyStartInterface) => Promise<boolean>;
