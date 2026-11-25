import { PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import { ADD_SERVICE_BUTTON_ID } from './constants';
import type { AddServiceButtonPropsInterface } from './types';

/** Page action of the service catalog: in the page header, on phones above the list. */
export const AddServiceButton = (props: AddServiceButtonPropsInterface) => {
  const { onClick, isBlock = false } = props;

  return (
    <Button
      id={ADD_SERVICE_BUTTON_ID}
      type="primary"
      icon={<PlusOutlined />}
      block={isBlock}
      onClick={onClick}
    >
      Add service
    </Button>
  );
};
