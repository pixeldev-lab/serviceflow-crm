import { Tag } from 'antd';

import { CLIENT_TYPE_LABELS } from '@/constants';

import type { ClientTypeTagPropsInterface } from './types';

export const ClientTypeTag = (props: ClientTypeTagPropsInterface) => {
  const { type } = props;

  return (
    <Tag color={type === 'commercial' ? 'processing' : 'success'} variant="filled">
      {CLIENT_TYPE_LABELS[type]}
    </Tag>
  );
};
