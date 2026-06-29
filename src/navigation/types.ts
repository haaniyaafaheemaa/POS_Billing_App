import { Invoice } from '../types';

export type BottomTabParamList = {
  BillingTab: undefined;
  HistoryTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  ReceiptPreview: {
    invoiceId?: string;
    invoice?: Invoice;
  };
};

// Declaring global namespaces for standard React Navigation autocomplete
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
