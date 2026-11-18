/** Pathname of the last page whose heading mounted; null until the first page renders. */
let lastPagePathname: string | null = null;

/** Records the page and tells whether it was opened by an in-app navigation (not the first load). */
export const isNewPage = (pathname: string) => {
  const isNavigation = lastPagePathname !== null && lastPagePathname !== pathname;
  lastPagePathname = pathname;

  return isNavigation;
};
