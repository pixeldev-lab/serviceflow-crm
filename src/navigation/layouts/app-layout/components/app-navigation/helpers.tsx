import type { MenuProps } from 'antd';
import { Link } from 'react-router';

import { MAIN_NAVIGATION_ITEMS, SECONDARY_NAVIGATION_ITEMS } from './constants';
import type { NavigationItemInterface } from './types';

type MenuItemsType = NonNullable<MenuProps['items']>;

export const toMenuItems = (items: NavigationItemInterface[]): MenuItemsType =>
  items.map((item) => {
    const Icon = item.icon;

    return {
      key: item.key,
      icon: <Icon />,
      label: <Link to={item.path}>{item.label}</Link>,
    };
  });

const isPathActive = (pathname: string, path: string): boolean => {
  if (path === '/') {
    return pathname === '/';
  }

  return pathname === path || pathname.startsWith(`${path}/`);
};

export const getSelectedKeys = (pathname: string): string[] => {
  const activeItem = [...MAIN_NAVIGATION_ITEMS, ...SECONDARY_NAVIGATION_ITEMS].find((item) =>
    isPathActive(pathname, item.path),
  );

  return activeItem ? [activeItem.key] : [];
};
