import { FilterOutlined } from '@ant-design/icons';
import { Badge, Button } from 'antd';

import type { FiltersButtonPropsInterface } from './types';

/** Opens `FilterSheet`; the badge counts the active filters in it. */
export const FiltersButton = (props: FiltersButtonPropsInterface) => {
  const { count, onClick, isIconOnly = false } = props;
  const label = count > 0 ? `Filters (${count} active)` : 'Filters';

  return (
    <Badge count={count} size="small" color="var(--sf-color-primary)">
      <Button
        icon={<FilterOutlined aria-hidden="true" />}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={onClick}
      >
        {isIconOnly ? null : 'Filters'}
      </Button>
    </Badge>
  );
};
