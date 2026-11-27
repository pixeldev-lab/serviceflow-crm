import { theme, type ThemeConfig } from 'antd';

const NO_FILL = 'transparent';

/**
 * The theme for touch screens: every hover colour of antd equals the colour at rest. A tap leaves
 * the tapped control in the hover state until the next tap elsewhere, which looked like a selected
 * or still pressed control. Pressed (`:active`) and focus colours stay, and so does the option
 * fill of selects and menus (`controlItemBgHover`): it also marks the option the arrow keys reached,
 * and those lists close with the tap.
 */
export const toTouchTheme = (config: ThemeConfig): ThemeConfig => {
  const token = theme.getDesignToken(config);
  const components = config.components ?? {};
  const menu = components.Menu ?? {};

  return {
    ...config,
    token: {
      ...config.token,
      colorPrimaryHover: token.colorPrimary,
      colorPrimaryBgHover: token.colorPrimaryBg,
      colorPrimaryBorderHover: token.colorPrimaryBorder,
      colorPrimaryTextHover: token.colorPrimaryText,
      colorLinkHover: token.colorLink,
      colorIconHover: token.colorIcon,
      colorBgTextHover: NO_FILL,
      colorErrorHover: token.colorError,
      colorErrorBgHover: token.colorErrorBg,
      colorErrorBorderHover: token.colorErrorBorder,
      colorErrorTextHover: token.colorErrorText,
      colorWarningHover: token.colorWarning,
      colorWarningBgHover: token.colorWarningBg,
      colorWarningBorderHover: token.colorWarningBorder,
      colorWarningTextHover: token.colorWarningText,
    },
    components: {
      ...components,
      Button: {
        ...components.Button,
        colorPrimaryHover: token.colorPrimary,
        colorErrorHover: token.colorError,
        colorErrorBgHover: token.colorErrorBg,
        defaultHoverBg: token.colorBgContainer,
        defaultHoverColor: token.colorText,
        defaultHoverBorderColor: token.colorBorder,
        textTextHoverColor: token.colorText,
        textHoverBg: NO_FILL,
        linkHoverBg: NO_FILL,
      },
      Input: { ...components.Input, hoverBorderColor: token.colorBorder },
      Select: { ...components.Select, hoverBorderColor: token.colorBorder },
      DatePicker: {
        ...components.DatePicker,
        hoverBorderColor: token.colorBorder,
        cellHoverBg: NO_FILL,
      },
      Segmented: {
        ...components.Segmented,
        itemHoverBg: NO_FILL,
        itemHoverColor: token.colorTextLabel,
      },
      Tabs: { ...components.Tabs, itemHoverColor: token.colorText },
      Menu: {
        ...menu,
        itemHoverBg: NO_FILL,
        itemHoverColor: token.colorText,
        darkItemHoverBg: menu.darkItemBg,
        darkItemHoverColor: menu.darkItemColor,
      },
      Table: {
        ...components.Table,
        rowHoverBg: token.colorBgContainer,
        rowSelectedHoverBg: token.controlItemBgActive,
      },
      Pagination: {
        ...components.Pagination,
        itemActiveColorHover: components.Pagination?.itemActiveColor ?? token.colorPrimary,
      },
    },
  };
};
