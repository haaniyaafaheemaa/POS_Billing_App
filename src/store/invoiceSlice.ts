import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Invoice } from '../types';

interface InvoiceState {
  invoices: Invoice[];
  loading: boolean;
}

const initialState: InvoiceState = {
  invoices: [],
  loading: true,
};

const invoiceSlice = createSlice({
  name: 'invoice',
  initialState,
  reducers: {
    setInvoices: (state, action: PayloadAction<Invoice[]>) => {
      state.invoices = action.payload;
      state.loading = false;
    },
    addInvoice: (state, action: PayloadAction<Invoice>) => {
      state.invoices.unshift(action.payload); // Newest invoices first
    },
    clearInvoices: (state) => {
      state.invoices = [];
    },
    setInvoiceLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setInvoices, addInvoice, clearInvoices, setInvoiceLoading } = invoiceSlice.actions;

// Selectors
export const selectInvoices = (state: { invoice: InvoiceState }) => state.invoice.invoices;
export const selectInvoiceLoading = (state: { invoice: InvoiceState }) => state.invoice.loading;
export const selectInvoiceById = (state: { invoice: InvoiceState }, id: string) =>
  state.invoice.invoices.find((inv) => inv.id === id);

export default invoiceSlice.reducer;
