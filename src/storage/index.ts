import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings, Invoice } from '../types';

const SETTINGS_KEY = '@pos_app_settings';
const INVOICES_KEY = '@pos_app_invoices';

export const saveSettingsToStorage = async (settings: Settings): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings to AsyncStorage', error);
    return false;
  }
};

export const loadSettingsFromStorage = async (): Promise<Settings | null> => {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Error loading settings from AsyncStorage', error);
    return null;
  }
};

export const saveInvoicesToStorage = async (invoices: Invoice[]): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
    return true;
  } catch (error) {
    console.error('Error saving invoices to AsyncStorage', error);
    return false;
  }
};

export const loadInvoicesFromStorage = async (): Promise<Invoice[]> => {
  try {
    const raw = await AsyncStorage.getItem(INVOICES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Error loading invoices from AsyncStorage', error);
    return [];
  }
};

export const clearAllStorage = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(SETTINGS_KEY);
    await AsyncStorage.removeItem(INVOICES_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing AsyncStorage data', error);
    return false;
  }
};
