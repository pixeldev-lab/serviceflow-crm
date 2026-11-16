import { App as AntApp, ConfigProvider } from 'antd';

import { AppRouter } from '@/navigation';
import { LIGHT_THEME } from '@/theme';

export const App = () => {
  return (
    <ConfigProvider theme={LIGHT_THEME}>
      <AntApp>
        <AppRouter />
      </AntApp>
    </ConfigProvider>
  );
};
