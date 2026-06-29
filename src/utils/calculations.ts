import { CartItem } from '../types';

/**
 * Calculates the subtotal of all items in the cart (sum of price * quantity)
 */
export const calculateSubtotal = (items: CartItem[]): number => {
  return items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
};

/**
 * Computes the absolute discount amount based on the subtotal and discount configuration
 */
export const calculateDiscountAmount = (
  subtotal: number,
  discountValue: number,
  discountType: 'percentage' | 'fixed'
): number => {
  if (discountValue <= 0) return 0;
  
  if (discountType === 'percentage') {
    // Cap percentage at 100%
    const rate = Math.min(Math.max(discountValue, 0), 100);
    return (subtotal * rate) / 100;
  } else {
    // Cap fixed discount at subtotal
    return Math.min(Math.max(discountValue, 0), subtotal);
  }
};

/**
 * Calculates the tax (GST/VAT) amount based on taxable amount and tax rate
 */
export const calculateTaxAmount = (
  taxableAmount: number,
  taxRatePercentage: number,
  isEnabled: boolean
): number => {
  if (!isEnabled || taxRatePercentage <= 0) return 0;
  const rate = Math.max(taxRatePercentage, 0);
  return (taxableAmount * rate) / 100;
};

/**
 * Calculates the grand total of the transaction
 */
export const calculateGrandTotal = (
  subtotal: number,
  discountAmount: number,
  taxAmount: number
): number => {
  return Math.max(0, subtotal - discountAmount + taxAmount);
};
