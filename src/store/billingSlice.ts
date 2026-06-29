import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, Product } from '../types';

interface BillingState {
  cartItems: CartItem[];
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  customerName: string;
  customerPhone: string;
}

const initialState: BillingState = {
  cartItems: [],
  discountType: 'percentage',
  discountValue: 0,
  customerName: '',
  customerPhone: '',
};

const billingSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product>) => {
      const existingItem = state.cartItems.find(
        (item) => item.product.id === action.payload.id
      );

      if (existingItem) {
        if (existingItem.quantity < action.payload.stock) {
          existingItem.quantity += 1;
        }
      } else {
        if (action.payload.stock > 0) {
          state.cartItems.push({ product: action.payload, quantity: 1 });
        }
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.product.id !== action.payload
      );
    },
    updateCartQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      const item = state.cartItems.find(
        (it) => it.product.id === action.payload.productId
      );
      if (item) {
        if (action.payload.quantity <= 0) {
          state.cartItems = state.cartItems.filter(
            (it) => it.product.id !== action.payload.productId
          );
        } else {
          // Cap at stock limit
          const maxStock = item.product.stock;
          item.quantity = Math.min(action.payload.quantity, maxStock);
        }
      }
    },
    setDiscount: (
      state,
      action: PayloadAction<{ value: number; type: 'percentage' | 'fixed' }>
    ) => {
      state.discountValue = Math.max(0, action.payload.value);
      state.discountType = action.payload.type;
    },
    setCustomerInfo: (
      state,
      action: PayloadAction<{ name: string; phone: string }>
    ) => {
      state.customerName = action.payload.name;
      state.customerPhone = action.payload.phone;
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.discountValue = 0;
      state.discountType = 'percentage';
      state.customerName = '';
      state.customerPhone = '';
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateCartQuantity,
  setDiscount,
  setCustomerInfo,
  clearCart,
} = billingSlice.actions;

// Selectors
export const selectCartItems = (state: { billing: BillingState }) => state.billing.cartItems;
export const selectDiscountDetails = (state: { billing: BillingState }) => ({
  value: state.billing.discountValue,
  type: state.billing.discountType,
});
export const selectCustomerInfo = (state: { billing: BillingState }) => ({
  name: state.billing.customerName,
  phone: state.billing.customerPhone,
});

export default billingSlice.reducer;
export type { BillingState };
