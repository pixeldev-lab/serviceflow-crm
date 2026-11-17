import { Tag } from 'antd';

import { INVOICE_STATUS_LABELS } from '@/constants';

import { INVOICE_STATUS_COLORS } from './constants';
import type { InvoiceStatusTagPropsInterface } from './types';

export const InvoiceStatusTag = (props: InvoiceStatusTagPropsInterface) => {
  const { status } = props;

  return (
    <Tag color={INVOICE_STATUS_COLORS[status]} bordered={false}>
      {INVOICE_STATUS_LABELS[status]}
    </Tag>
  );
};
