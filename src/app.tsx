import { App as AntApp } from 'antd';

import { QueryProvider } from '@/api';
import { AppRouter } from '@/navigation';
import { ThemeProvider } from '@/theme';

export const App = () => {
  return (
    <ThemeProvider>
      <AntApp>
        <QueryProvider>
          <AppRouter />
        </QueryProvider>
      </AntApp>
    </ThemeProvider>
  );
};
