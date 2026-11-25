import { App as AntApp } from 'antd';

import { QueryProvider } from '@/api';
import { useIgnoreHeldEnter } from '@/hooks';
import { AppRouter, WorkspaceGate } from '@/navigation';
import { ThemeProvider } from '@/theme';

export const App = () => {
  useIgnoreHeldEnter();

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
