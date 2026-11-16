import { theme, type ThemeConfig } from 'antd';

import { BASE_THEME } from './base-theme';
import { PALETTE } from './palette';

export const DARK_THEME: ThemeConfig = {
  ...BASE_THEME,
  algorithm: theme.darkAlgorithm,
  token: {
    ...BASE_THEME.token,
    colorPrimary: PALETTE.green400,
    colorInfo: PALETTE.lake400,
    colorSuccess: PALETTE.moss400,
    colorWarning: PALETTE.ochre400,
    colorError: PALETTE.clay400,
    colorPrimaryBg: '#1a261c',
    colorPrimaryBgHover: '#213224',
    colorPrimaryBorder: '#2f4a35',
    colorLink: PALETTE.green300,
    colorTextBase: '#ece8e0',
    colorBgBase: PALETTE.night900,
    colorBgLayout: PALETTE.night950,
    colorBgContainer: PALETTE.night900,
    colorBgElevated: PALETTE.night850,
    colorBorder: PALETTE.night700,
    colorBorderSecondary: PALETTE.night800,
  },
  components: {
    ...BASE_THEME.components,
    Layout: {
      ...BASE_THEME.components?.Layout,
      siderBg: PALETTE.night900,
      headerBg: PALETTE.night900,
      bodyBg: PALETTE.night950,
    },
    Menu: {
      ...BASE_THEME.components?.Menu,
      darkItemBg: PALETTE.night900,
      darkSubMenuItemBg: PALETTE.night900,
      darkItemColor: 'rgba(236, 232, 224, 0.68)',
      darkItemHoverBg: PALETTE.night800,
      darkItemHoverColor: '#ffffff',
      darkItemSelectedBg: PALETTE.green700,
      darkItemSelectedColor: '#ffffff',
    },
  },
};
