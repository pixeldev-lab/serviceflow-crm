import { theme, type ThemeConfig } from 'antd';

import { BASE_THEME } from './base-theme';
import { PALETTE } from './palette';

/** Short and tight, as in the light theme; darker, or it would not show on dark surfaces. */
const FLOATING_SHADOW = '0 1px 2px rgba(0, 0, 0, 0.4), 0 6px 12px -2px rgba(0, 0, 0, 0.5)';

const POPUP_SHADOW = `0 0 0 1px ${PALETTE.night700}, ${FLOATING_SHADOW}`;

export const DARK_THEME: ThemeConfig = {
  ...BASE_THEME,
  algorithm: theme.darkAlgorithm,
  token: {
    ...BASE_THEME.token,
    // Darker seed keeps white button text readable; green text uses colorPrimaryText.
    colorPrimary: PALETTE.greenSeedNight,
    colorPrimaryText: PALETTE.green300,
    colorInfo: PALETTE.lakeSeedNight,
    colorInfoBg: PALETTE.lakeNight,
    colorInfoBorder: PALETTE.lakeNightBorder,
    colorSuccess: PALETTE.mossSeedNight,
    colorSuccessBg: PALETTE.mossNight,
    colorSuccessBorder: PALETTE.mossNightBorder,
    colorWarning: PALETTE.ochre400,
    colorWarningBg: PALETTE.ochreNight,
    colorWarningBorder: PALETTE.ochreNightBorder,
    colorError: PALETTE.claySeedNight,
    colorErrorBg: PALETTE.clayNight,
    colorErrorBorder: PALETTE.clayNightBorder,
    colorPrimaryBg: '#1a261c',
    colorPrimaryBgHover: '#213224',
    colorPrimaryBorder: '#2f4a35',
    // Halo around focused inputs and selects; the default is too faint to see.
    controlOutline: 'rgba(140, 194, 154, 0.35)',
    colorLink: PALETTE.green300,
    // The default hover fades the link into the background (2.4:1).
    colorLinkHover: PALETTE.green300,
    colorLinkActive: PALETTE.greenLinkNight,
    colorTextBase: '#ece8e0',
    colorTextTertiary: PALETTE.fog500,
    colorTextDescription: PALETTE.fog500,
    colorTextPlaceholder: PALETTE.fog600,
    colorTextQuaternary: PALETTE.fog700,
    colorIcon: PALETTE.fog500,
    colorIconHover: '#ece8e0',
    colorBgBase: PALETTE.night900,
    colorBgLayout: PALETTE.night950,
    colorBgContainer: PALETTE.night900,
    colorBgElevated: PALETTE.night850,
    // Tooltips, close to the light theme's; antd lightens the base colour into a bright green.
    colorBgSpotlight: PALETTE.night600,
    colorBorder: PALETTE.night700,
    // Same as enabled controls; antd lightens the base colour into a green brighter than theirs.
    colorBorderDisabled: PALETTE.night700,
    colorBorderSecondary: PALETTE.night800,
    boxShadowSecondary: FLOATING_SHADOW,
  },
  components: {
    ...BASE_THEME.components,
    // Popups without a border of their own get a hairline edge with the shadow.
    Dropdown: { boxShadowSecondary: POPUP_SHADOW },
    Select: { boxShadowSecondary: POPUP_SHADOW },
    DatePicker: { boxShadowSecondary: POPUP_SHADOW },
    Layout: {
      ...BASE_THEME.components?.Layout,
      siderBg: PALETTE.night900,
      headerBg: PALETTE.night900,
      bodyBg: PALETTE.night950,
    },
    // The danger seed is light enough for red text on dark surfaces, too light for white text
    // on a solid danger button (3.4:1), so that button gets dark text.
    // Default buttons take the link colours: antd's own hover and pressed text are 4.5:1 and 2.5:1.
    // Primary buttons: antd's own hover is too light for white text (4:1).
    // Danger buttons get brighter when pressed: antd's own pressed colour is too dark for the dark
    // text of solid buttons (3.8:1) and for the text of outlined and text buttons (3.6:1 and 2.2:1).
    Button: {
      ...BASE_THEME.components?.Button,
      colorPrimaryHover: PALETTE.green500,
      dangerColor: PALETTE.night950,
      colorErrorActive: PALETTE.claySeedNight,
      colorErrorBgActive: PALETTE.clayNightBorder,
      defaultHoverColor: PALETTE.green300,
      defaultHoverBorderColor: PALETTE.green300,
      defaultActiveColor: PALETTE.greenLinkNight,
      defaultActiveBorderColor: PALETTE.greenLinkNight,
    },
    // Active page number is text; the primary seed is too dark for it on dark surfaces.
    Pagination: {
      itemActiveColor: PALETTE.green300,
      itemActiveColorHover: PALETTE.green300,
    },
    // Same for the selected tab label and its ink bar.
    Tabs: {
      itemSelectedColor: PALETTE.green300,
      itemActiveColor: PALETTE.green300,
      itemHoverColor: PALETTE.green300,
      inkBarColor: PALETTE.green300,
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
