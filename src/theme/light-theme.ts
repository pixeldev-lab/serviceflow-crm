import { theme, type ThemeConfig } from 'antd';

import { BASE_THEME } from './base-theme';
import { PALETTE } from './palette';

/** Short and tight: antd's default spreads 36 px around the popup and looks smeared. */
const FLOATING_SHADOW = '0 1px 2px rgba(31, 38, 32, 0.08), 0 6px 12px -2px rgba(31, 38, 32, 0.14)';

const POPUP_SHADOW = `0 0 0 1px ${PALETTE.sand300}, ${FLOATING_SHADOW}`;

export const LIGHT_THEME: ThemeConfig = {
  ...BASE_THEME,
  algorithm: theme.defaultAlgorithm,
  token: {
    ...BASE_THEME.token,
    colorPrimary: PALETTE.green600,
    // Status colours are used as text (tags, messages), so they use text-safe shades.
    colorInfo: PALETTE.lake700,
    colorInfoBg: PALETTE.lake100,
    colorInfoBorder: PALETTE.lake200,
    colorSuccess: PALETTE.moss700,
    colorSuccessBg: PALETTE.moss100,
    colorSuccessBorder: PALETTE.moss200,
    colorWarning: PALETTE.ochre700,
    colorWarningBg: PALETTE.ochre100,
    colorWarningBorder: PALETTE.ochre200,
    colorError: PALETTE.clay700,
    colorErrorBg: PALETTE.clay100,
    colorErrorBorder: PALETTE.clay200,
    colorPrimaryBg: '#e8f0e6',
    colorPrimaryBgHover: '#d9e7d6',
    colorPrimaryBorder: '#b7d0b9',
    // Halo around focused inputs and selects; the default is too faint to see.
    controlOutline: 'rgba(47, 107, 63, 0.3)',
    colorLink: PALETTE.green600,
    // The default hover fades the link into the background (3.5:1).
    colorLinkHover: PALETTE.green700,
    colorTextBase: PALETTE.stone900,
    // Solid muted text colours: the default alpha shades are too faint on sand (2.7:1).
    colorTextSecondary: PALETTE.stone600,
    colorTextTertiary: PALETTE.stone500,
    colorTextDescription: PALETTE.stone500,
    colorTextPlaceholder: PALETTE.stone450,
    colorTextQuaternary: PALETTE.stone400,
    colorIcon: PALETTE.stone500,
    colorIconHover: PALETTE.stone900,
    colorBgLayout: PALETTE.sand100,
    colorBgContainer: PALETTE.sand50,
    colorBgElevated: '#ffffff',
    // Solid tooltips: antd's are 85% opaque, so large text below shows through.
    colorBgSpotlight: PALETTE.stone800,
    colorBorder: PALETTE.sand300,
    // Same as enabled controls; antd's own is a neutral grey.
    colorBorderDisabled: PALETTE.sand300,
    colorBorderSecondary: PALETTE.sand200,
    boxShadowSecondary: FLOATING_SHADOW,
  },
  components: {
    ...BASE_THEME.components,
    // Popups without a border of their own get a hairline edge with the shadow.
    Dropdown: { boxShadowSecondary: POPUP_SHADOW },
    Select: { boxShadowSecondary: POPUP_SHADOW },
    DatePicker: { boxShadowSecondary: POPUP_SHADOW },
    // Danger buttons get darker: antd's own hover is too light for white text (4.4:1) and for the
    // text of outlined and text buttons (4.2:1 and 3.6:1).
    Button: {
      ...BASE_THEME.components?.Button,
      colorErrorHover: PALETTE.clay800,
      colorErrorActive: PALETTE.clay900,
    },
    Layout: {
      ...BASE_THEME.components?.Layout,
      siderBg: PALETTE.green900,
      headerBg: PALETTE.sand50,
      bodyBg: PALETTE.sand100,
    },
    // The default fill of neutral tags is nearly the page background.
    Tag: {
      ...BASE_THEME.components?.Tag,
      defaultBg: '#e9e4d9',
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
