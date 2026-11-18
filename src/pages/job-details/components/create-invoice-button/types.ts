import type { ButtonProps } from 'antd';

import type { BackLinkStateInterface } from '@/hooks';

export interface CreateInvoiceButtonPropsInterface {
  jobId: string;
  /** Route state for the new invoice page, so it returns to this job. */
  linkState: BackLinkStateInterface;
  type?: ButtonProps['type'];
  isBlock?: boolean;
}
