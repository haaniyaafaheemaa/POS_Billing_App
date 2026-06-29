import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Settings } from '../types';

interface SettingsState {
  settings: Settings;
  loading: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  storeInfo: {
    name: 'The Artisanal Cup Café',
    address: '1024 Indigo Way, Suite B, Seattle, WA',
    phone: '(206) 555-0143',
  },
  taxEnabled: true,
  taxRate: 8.5, // 8.5% default tax
  currency: '$',
  receiptFooter: 'Thank you for supporting our small business!',
  autoPrint: false,
  darkMode: false,
};

const initialState: SettingsState = {
  settings: DEFAULT_SETTINGS,
  loading: true,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setSettings: (state, action: PayloadAction<Settings>) => {
      state.settings = action.payload;
      state.loading = false;
    },
    updateSettings: (state, action: PayloadAction<Partial<Settings>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    resetSettings: (state) => {
      state.settings = DEFAULT_SETTINGS;
    },
    setSettingsLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setSettings, updateSettings, resetSettings, setSettingsLoading } = settingsSlice.actions;

// Selectors
export const selectSettings = (state: { settings: SettingsState }) => state.settings.settings;
export const selectSettingsLoading = (state: { settings: SettingsState }) => state.settings.loading;
export const selectCurrency = (state: { settings: SettingsState }) => state.settings.settings.currency;

export default settingsSlice.reducer;
export { DEFAULT_SETTINGS };
