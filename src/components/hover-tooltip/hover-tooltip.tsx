import { Tooltip } from 'antd';

import { useCanHover } from '@/hooks';

import type { HoverTooltipPropsType } from './types';

/**
 * antd `Tooltip` for pointers that can hover. On touch screens a tap opened it and it stayed
 * open, so there it never opens; the wrapped control keeps its `aria-label` or visible text.
 */
export const HoverTooltip = (props: HoverTooltipPropsType) => {
  const { open, ...tooltipProps } = props;
  const canHover = useCanHover();

  // The tooltip stays mounted either way, so its child keeps focus when the title changes.
  return <Tooltip {...tooltipProps} open={canHover ? open : false} />;
};
