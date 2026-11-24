import {
  CalendarOutlined,
  ContactsOutlined,
  FileTextOutlined,
  HomeOutlined,
  SettingOutlined,
  TeamOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import type { TooltipProps } from 'antd';

import { ROUTE_PATHS } from '@/navigation/route-paths';
import type { NavigationItemInterface } from './types';

export const MAIN_NAVIGATION_ITEMS: NavigationItemInterface[] = [
  { key: 'dashboard', label: 'Dashboard', path: ROUTE_PATHS.dashboard, icon: HomeOutlined },
  { key: 'jobs', label: 'Jobs', path: ROUTE_PATHS.jobs, icon: ToolOutlined },
  { key: 'schedule', label: 'Schedule', path: ROUTE_PATHS.schedule, icon: CalendarOutlined },
  { key: 'clients', label: 'Clients', path: ROUTE_PATHS.clients, icon: ContactsOutlined },
  { key: 'invoices', label: 'Invoices', path: ROUTE_PATHS.invoices, icon: FileTextOutlined },
  { key: 'team', label: 'Team', path: ROUTE_PATHS.team, icon: TeamOutlined },
];

export const SECONDARY_NAVIGATION_ITEMS: NavigationItemInterface[] = [
  { key: 'settings', label: 'Settings', path: ROUTE_PATHS.settings, icon: SettingOutlined },
];

/** Keeps the menu's tooltips mounted (the items keep focus) but never opens them. */
export const CLOSED_TOOLTIP: TooltipProps = { open: false };
