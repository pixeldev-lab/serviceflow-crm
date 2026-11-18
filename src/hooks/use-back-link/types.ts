/** Where a page was opened from; links into details and forms pass it in route state. */
export interface BackLinkOriginInterface {
  /** Path with its search, so the week, filters and page survive the round trip. */
  path: string;
  label: string;
  /** Route state of the origin page, so its own back link keeps working after returning. */
  state?: BackLinkStateInterface;
}

export interface BackLinkStateInterface {
  from?: BackLinkOriginInterface;
}

export interface BackLinkInterface {
  path: string;
  label: string;
  /** State to navigate back with. */
  state?: BackLinkStateInterface;
  /** Validated state of the current page, to forward when the page is replaced (after a save). */
  routeState?: BackLinkStateInterface;
}
