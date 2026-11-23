import { INVOICE_STATUS_LABELS } from '@/constants';

import { StatusTag } from '../status-tag';
import { INVOICE_STATUS_COLORS } from './constants';
import type { InvoiceStatusTagPropsInterface } from './types';

export const InvoiceStatusTag = (props: InvoiceStatusTagPropsInterface) => {
  const { status, hasMenu } = props;

  return (
    <StatusTag
      color={INVOICE_STATUS_COLORS[status]}
      label={INVOICE_STATUS_LABELS[status]}
      hasMenu={hasMenu}
    />
  );
};
