/** The drawer's fixed full-window layer (mask and panel) around its panel. */
export const getDrawerLayer = (panel: HTMLElement) => panel.closest<HTMLElement>('.ant-drawer');
