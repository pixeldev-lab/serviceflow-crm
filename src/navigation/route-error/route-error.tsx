import { useRouteError } from 'react-router';

import { ErrorState } from '@/components';

/**
 * Error boundary of the page routes: a page that fails to load (e.g. its code chunk is
 * gone after a deploy) or throws while rendering shows an error inside the app layout.
 */
export const RouteError = () => {
  const error = useRouteError();

  const handleReload = () => {
    window.location.reload();
  };

  return <ErrorState error={error} onRetry={handleReload} />;
};
