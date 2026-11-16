import { App as AntApp } from 'antd';

import { QueryProvider } from '@/api';
import { AppRouter, WorkspaceGate } from '@/navigation';
import { ThemeProvider } from '@/theme';

export const App = () => {
  return (
    <ThemeProvider>
      <AntApp>
        <QueryProvider>
          <WorkspaceGate>
            <AppRouter />
          </WorkspaceGate>
        </QueryProvider>
      </AntApp>
    </ThemeProvider>
  );
};
