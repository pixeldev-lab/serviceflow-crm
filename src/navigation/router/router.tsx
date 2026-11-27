import { RouterProvider } from 'react-router/dom';

import { browserRouter } from './browser-router';

export const AppRouter = () => <RouterProvider router={browserRouter} />;
