import { configureStore } from '@reduxjs/toolkit';
import settingsReducer from './settingsSlice';
import billingReducer from './billingSlice';
import invoiceReducer from './invoiceSlice';
import { saveSettingsToStorage, saveInvoicesToStorage } from '../storage';

export const store = configureStore({
  reducer: {
    settings: settingsReducer,
    billing: billingReducer,
    invoice: invoiceReducer,
  },
  // Ensure non-serializable checks are relaxed for standard performance
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Subscription for automated persistence
let previousSettings = store.getState().settings.settings;
let previousInvoices = store.getState().invoice.invoices;

store.subscribe(() => {
  const state = store.getState();
  
  // Save settings when modified
  const currentSettings = state.settings.settings;
  if (currentSettings !== previousSettings) {
    previousSettings = currentSettings;
    saveSettingsToStorage(currentSettings);
  }
  
  // Save invoices when modified
  const currentInvoices = state.invoice.invoices;
  if (currentInvoices !== previousInvoices) {
    previousInvoices = currentInvoices;
    saveInvoicesToStorage(currentInvoices);
  }
});

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
export type AppState = ReturnType<typeof store.getState>;
