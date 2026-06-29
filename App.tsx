import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';

import { store } from './src/store';
import { ToastProvider } from './src/components/Toast';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useAppDispatch } from './src/hooks/useRedux';
import { setSettings } from './src/store/settingsSlice';
import { setInvoices } from './src/store/invoiceSlice';
import { loadSettingsFromStorage, loadInvoicesFromStorage } from './src/storage';
import { colors } from './src/theme';

function AppContent() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const hydrateState = async () => {
      try {
        // Load Settings from AsyncStorage
        const savedSettings = await loadSettingsFromStorage();
        if (savedSettings) {
          dispatch(setSettings(savedSettings));
        } else {
          // If no settings exist, hydrate with store defaults to set loading: false
          const defaultSettings = store.getState().settings.settings;
          dispatch(setSettings(defaultSettings));
        }

        // Load Invoices from AsyncStorage
        const savedInvoices = await loadInvoicesFromStorage();
        dispatch(setInvoices(savedInvoices));
      } catch (err) {
        console.error('Error hydrating app state:', err);
      }
    };

    hydrateState();
  }, [dispatch]);

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

function App() {
  return (
    <Provider store={store}>
      <ToastProvider>
        <SafeAreaProvider>
          <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
          <AppContent />
        </SafeAreaProvider>
      </ToastProvider>
    </Provider>
  );
}

export default App;
