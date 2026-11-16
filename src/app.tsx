import { App as AntApp } from 'antd';

import { AppRouter } from '@/navigation';
import { ThemeProvider } from '@/theme';

export const App = () => {
  return (
    <ThemeProvider>
      <AntApp>
        <AppRouter />
      </AntApp>
    </ThemeProvider>
  );
};
