import type { MenuProps } from 'antd';
import type { ReactNode } from 'react';

export type StatusMenuItemsType = NonNullable<MenuProps['items']>;

export type StatusMenuClickHandlerType = NonNullable<MenuProps['onClick']>;

export interface StatusMenuButtonPropsInterface {
  /** Takes the focus back after a change or a dialog. */
  id: string;
  /** Name of the current status. */
  label: string;
  items: StatusMenuItemsType;
  onMenuClick: StatusMenuClickHandlerType;
  /** A change that is not shown at once is being saved. */
  isBusy?: boolean;
  /** The status tag with the caret. */
  children: ReactNode;
}
