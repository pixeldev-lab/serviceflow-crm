export interface StatusTagPropsInterface {
  /** Semantic tag colour from the theme's status tokens. */
  color: string;
  label: string;
  /** Shows a caret inside the tag when the tag opens a menu. */
  hasMenu?: boolean | undefined;
}
