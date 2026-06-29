export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  category: string;
  stock: number;
  image?: string; // Optional image URL or asset
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface StoreInfo {
  name: string;
  address: string;
  phone: string;
}

export interface Settings {
  storeInfo: StoreInfo;
  taxEnabled: boolean;
  taxRate: number; // e.g. 18 for 18%
  currency: string; // e.g. '$', '₹', '€', '£'
  receiptFooter: string;
  autoPrint: boolean;
  darkMode?: boolean;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  items: CartItem[];
  subtotal: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number; // The numeric input (e.g. 10 for 10% or $10)
  discountAmount: number; // The computed discount value in currency
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  createdAt: string; // ISO string
  customerName?: string;
  customerPhone?: string;
  cashierName: string;
}
