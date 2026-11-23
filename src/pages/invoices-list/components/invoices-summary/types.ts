import type { InvoicesListQueryType } from '@shared/schemas';
import type { InvoicesSummaryInterface, InvoiceStatusType } from '@shared/types';

import type { InvoicesFilterPatchType, PaidPresetKeyType } from '../../types';

export interface SummaryCardInterface {
  key: keyof InvoicesSummaryInterface;
  label: string;
  statuses: InvoiceStatusType[];
  /** Payment dates the totals are counted for; none by default. */
  paidPreset?: PaidPresetKeyType;
  tone: 'default' | 'danger' | 'success';
}

export type FilterInvoicesType = (patch: InvoicesFilterPatchType) => void;

export interface InvoicesSummaryPropsInterface {
  params: InvoicesListQueryType;
  onFilter: FilterInvoicesType;
}
