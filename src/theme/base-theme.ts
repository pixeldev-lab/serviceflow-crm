import type { ThemeConfig } from 'antd';

import { THEME_CSS_VAR_KEY } from './css-var-key';
import { FONT_FAMILY } from './font-family';

export const BASE_THEME: ThemeConfig = {
  cssVar: { prefix: 'sf', key: THEME_CSS_VAR_KEY },
  hashed: false,
  token: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,
    controlHeight: 36,
    // Focused inputs, selects and pickers show only the border colour change, no halo around it.
    controlOutlineWidth: 0,
    wireframe: false,
  },
  components: {
    Layout: {
      headerHeight: 64,
      headerPadding: '0 24px',
    },
    Menu: {
      itemHeight: 40,
      itemBorderRadius: 8,
      itemMarginInline: 12,
      iconSize: 16,
    },
    Table: {
      cellPaddingBlock: 10,
    },
    Card: {
      paddingLG: 20,
    },
    Button: {
      fontWeight: 500,
      primaryShadow: 'none',
      defaultShadow: 'none',
    },
  },
};
