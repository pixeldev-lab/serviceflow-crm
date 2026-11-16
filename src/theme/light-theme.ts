import { theme, type ThemeConfig } from 'antd';

import { BASE_THEME } from './base-theme';
import { PALETTE } from './palette';

export const LIGHT_THEME: ThemeConfig = {
  ...BASE_THEME,
  algorithm: theme.defaultAlgorithm,
  token: {
    ...BASE_THEME.token,
    colorPrimary: PALETTE.green600,
    colorInfo: PALETTE.lake500,
    colorSuccess: PALETTE.moss500,
    colorWarning: PALETTE.ochre500,
    colorError: PALETTE.clay500,
    colorPrimaryBg: '#e8f0e6',
    colorPrimaryBgHover: '#d9e7d6',
    colorPrimaryBorder: '#b7d0b9',
    colorLink: PALETTE.green600,
    colorTextBase: PALETTE.stone900,
    colorBgLayout: PALETTE.sand100,
    colorBgContainer: PALETTE.sand50,
    colorBgElevated: '#ffffff',
    colorBorder: PALETTE.sand300,
    colorBorderSecondary: PALETTE.sand200,
  },
  components: {
    ...BASE_THEME.components,
    Layout: {
      ...BASE_THEME.components?.Layout,
      siderBg: PALETTE.green900,
      headerBg: PALETTE.sand50,
      bodyBg: PALETTE.sand100,
    },
    Menu: {
      ...BASE_THEME.components?.Menu,
      darkItemBg: PALETTE.green900,
      darkSubMenuItemBg: PALETTE.green900,
      darkItemColor: 'rgba(245, 241, 234, 0.72)',
      darkItemHoverBg: PALETTE.green800,
      darkItemHoverColor: PALETTE.sand50,
      darkItemSelectedBg: PALETTE.green700,
      darkItemSelectedColor: '#ffffff',
    },
  },
};
