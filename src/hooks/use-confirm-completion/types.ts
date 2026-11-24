export interface SingleCompletionInterface {
  jobNumber: number;
}

export interface BulkCompletionInterface {
  /** Selected jobs of any status; only those in progress are completed. */
  jobCount: number;
}

/** One job, or the jobs selected for a bulk action. */
export type CompletionType = SingleCompletionInterface | BulkCompletionInterface;

/** Resolves true when the user chose to complete. */
export type ConfirmCompletionType = (completion: CompletionType) => Promise<boolean>;

export interface CompletionDialogInterface {
  title: string;
  content: string;
  okText: string;
  cancelText: string;
}
