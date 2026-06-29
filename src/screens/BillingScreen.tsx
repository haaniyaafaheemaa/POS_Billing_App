import React, { useState, useMemo } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ShoppingCart, ShoppingBag, Trash2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import {
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
  setDiscount,
  setCustomerInfo,
  selectCartItems,
  selectDiscountDetails,
  selectCustomerInfo,
} from '../store/billingSlice';
import { selectSettings } from '../store/settingsSlice';
import { addInvoice, selectInvoices } from '../store/invoiceSlice';
import { SAMPLE_PRODUCTS, CATEGORIES } from '../constants/products';
import { colors, spacing, textStyles } from '../theme';
import { ProductCard } from '../components/ProductCard';
import { CartItem } from '../components/CartItem';
import { CategoryChip } from '../components/CategoryChip';
import { SearchInput } from '../components/SearchInput';
import { SummaryCard } from '../components/SummaryCard';
import { Button } from '../components/Button';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../components/Toast';
import { RootStackParamList } from '../navigation/types';
import {
  calculateSubtotal,
  calculateDiscountAmount,
  calculateTaxAmount,
  calculateGrandTotal,
} from '../utils/calculations';
import { generateInvoiceNumber } from '../utils/formatters';

type BillingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export const BillingScreen: React.FC = () => {
  const navigation = useNavigation<BillingScreenNavigationProp>();
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  // Redux State
  const cartItems = useAppSelector(selectCartItems);
  const discountDetails = useAppSelector(selectDiscountDetails);
  const customerInfo = useAppSelector(selectCustomerInfo);
  const settings = useAppSelector(selectSettings);
  const invoices = useAppSelector(selectInvoices);

  // Active Screen Segment: 'catalog' | 'basket'
  const [activeSegment, setActiveSegment] = useState<'catalog' | 'basket'>('catalog');

  // Search & Category States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Local Product Stock State (to track stock deductions locally during session)
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);

  // Modal Dialog States
  const [discountModalVisible, setDiscountModalVisible] = useState(false);
  const [tempDiscountVal, setTempDiscountVal] = useState(String(discountDetails.value || ''));
  const [tempDiscountType, setTempDiscountType] = useState<'percentage' | 'fixed'>(discountDetails.type);

  const [customerModalVisible, setCustomerModalVisible] = useState(false);
  const [tempCustName, setTempCustName] = useState(customerInfo.name);
  const [tempCustPhone, setTempCustPhone] = useState(customerInfo.phone);

  const [confirmClearVisible, setConfirmClearVisible] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Memoized Calculations
  const subtotal = useMemo(() => calculateSubtotal(cartItems), [cartItems]);
  const discountAmount = useMemo(
    () => calculateDiscountAmount(subtotal, discountDetails.value, discountDetails.type),
    [subtotal, discountDetails]
  );
  const taxableAmount = useMemo(() => Math.max(0, subtotal - discountAmount), [subtotal, discountAmount]);
  const taxAmount = useMemo(
    () => calculateTaxAmount(taxableAmount, settings.taxRate, settings.taxEnabled),
    [taxableAmount, settings]
  );
  const grandTotal = useMemo(
    () => calculateGrandTotal(subtotal, discountAmount, taxAmount),
    [subtotal, discountAmount, taxAmount]
  );

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesCategory =
        selectedCategory === 'All' || prod.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.sku.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  // Handlers
  const handleAddToCart = (product: typeof SAMPLE_PRODUCTS[0]) => {
    // Find current quantity in cart
    const cartItem = cartItems.find((item) => item.product.id === product.id);
    const cartQty = cartItem ? cartItem.quantity : 0;

    if (cartQty >= product.stock) {
      showToast(`Cannot add more. Stock limit of ${product.stock} units reached.`, 'error');
      return;
    }

    dispatch(addToCart(product));
    showToast(`Added ${product.name} to basket`, 'success');
  };

  const handleUpdateQuantity = (productId: string, newQty: number, maxStock: number) => {
    if (newQty > maxStock) {
      showToast(`Cannot exceed stock limit of ${maxStock} units.`, 'error');
      return;
    }
    dispatch(updateCartQuantity({ productId, quantity: newQty }));
  };

  const handleSaveDiscount = () => {
    const val = parseFloat(tempDiscountVal);
    if (tempDiscountVal && (isNaN(val) || val < 0)) {
      showToast('Please enter a valid positive discount', 'error');
      return;
    }

    if (tempDiscountType === 'percentage' && val > 100) {
      showToast('Discount percentage cannot exceed 100%', 'error');
      return;
    }

    if (tempDiscountType === 'fixed' && val > subtotal) {
      showToast('Fixed discount cannot exceed the subtotal', 'error');
      return;
    }

    dispatch(setDiscount({ value: isNaN(val) ? 0 : val, type: tempDiscountType }));
    setDiscountModalVisible(false);
    showToast('Discount applied successfully', 'success');
  };

  const handleSaveCustomer = () => {
    dispatch(setCustomerInfo({ name: tempCustName, phone: tempCustPhone }));
    setCustomerModalVisible(false);
    showToast('Customer information updated', 'success');
  };

  const handleClearBasketConfirm = () => {
    dispatch(clearCart());
    setConfirmClearVisible(false);
    showToast('Basket cleared', 'info');
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      showToast('Cannot checkout an empty basket', 'error');
      return;
    }

    setCheckoutLoading(true);

    // Simulate payment processing / validation
    setTimeout(() => {
      // Create invoice model
      const nextSeqNumber = invoices.length + 1;
      const invoiceNumber = generateInvoiceNumber(nextSeqNumber);
      
      const newInvoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber,
        items: [...cartItems],
        subtotal,
        discountType: discountDetails.type,
        discountValue: discountDetails.value,
        discountAmount,
        taxRate: settings.taxRate,
        taxAmount,
        grandTotal,
        createdAt: new Date().toISOString(),
        customerName: customerInfo.name ? customerInfo.name.trim() : undefined,
        customerPhone: customerInfo.phone ? customerInfo.phone.trim() : undefined,
        cashierName: 'Manager Ledger',
      };

      // Deduct stock levels in local inventory
      const updatedProducts = products.map((prod) => {
        const cartItem = cartItems.find((item) => item.product.id === prod.id);
        if (cartItem) {
          return {
            ...prod,
            stock: Math.max(0, prod.stock - cartItem.quantity),
          };
        }
        return prod;
      });

      setProducts(updatedProducts);

      // Save to history slice & clear active cart
      dispatch(addInvoice(newInvoice));
      dispatch(clearCart());
      
      setCheckoutLoading(false);
      showToast('Transaction finalized successfully', 'success');

      // Navigate to receipt screen
      navigation.navigate('ReceiptPreview', { invoice: newInvoice });
    }, 1200);
  };

  // Render list items helpers
  const totalCartUnits = cartItems.reduce((acc, it) => acc + it.quantity, 0);

  return (
    <SafeAreaView style={styles.safeContainer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        {/* SEGMENTED TAB SELECTOR */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentButton, activeSegment === 'catalog' && styles.activeSegmentButton]}
            onPress={() => setActiveSegment('catalog')}
          >
            <ShoppingBag size={16} color={activeSegment === 'catalog' ? colors.primary : colors.text.muted} />
            <Text style={[styles.segmentText, activeSegment === 'catalog' && styles.activeSegmentText]}>
              Products
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentButton, activeSegment === 'basket' && styles.activeSegmentButton]}
            onPress={() => setActiveSegment('basket')}
          >
            <ShoppingCart size={16} color={activeSegment === 'basket' ? colors.primary : colors.text.muted} />
            <Text style={[styles.segmentText, activeSegment === 'basket' && styles.activeSegmentText]}>
              Basket
            </Text>
            {totalCartUnits > 0 && (
              <View style={styles.segmentBadge}>
                <Text style={styles.segmentBadgeText}>{totalCartUnits}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* TAB CONTENTS */}
        {activeSegment === 'catalog' ? (
          /* PRODUCT CATALOG VIEW */
          <View style={styles.tabContent}>
            {/* Search and Category Filters */}
            <View style={styles.filterSection}>
              <SearchInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search products by name or SKU..."
                style={styles.searchBar}
              />
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={CATEGORIES}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.categoryList}
                renderItem={({ item }) => (
                  <CategoryChip
                    label={item}
                    active={selectedCategory === item}
                    onPress={() => setSelectedCategory(item)}
                  />
                )}
              />
            </View>

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <FlatList
                data={filteredProducts}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={styles.gridRow}
                contentContainerStyle={styles.gridContent}
                renderItem={({ item }) => {
                  const cartItem = cartItems.find((it) => it.product.id === item.id);
                  return (
                    <ProductCard
                      product={item}
                      cartQuantity={cartItem ? cartItem.quantity : 0}
                      onAdd={() => handleAddToCart(item)}
                      currencySymbol={settings.currency}
                    />
                  );
                }}
              />
            ) : (
              <EmptyState
                title="No Products Found"
                message={
                  searchQuery.length > 0
                    ? `We couldn't find any products matching "${searchQuery}"`
                    : 'No items in this category'
                }
                actionLabel="Clear Filter"
                onActionPress={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
              />
            )}
          </View>
        ) : (
          /* BASKET CHECKOUT VIEW */
          <View style={styles.tabContent}>
            {cartItems.length > 0 ? (
              <View style={styles.basketContainer}>
                {/* Cart list header */}
                <View style={styles.basketHeader}>
                  <Text style={styles.basketTitle}>Basket Items ({totalCartUnits})</Text>
                  <TouchableOpacity
                    onPress={() => setConfirmClearVisible(true)}
                    style={styles.clearCartBtn}
                  >
                    <Trash2 size={16} color={colors.error} />
                    <Text style={styles.clearCartText}>Empty</Text>
                  </TouchableOpacity>
                </View>

                {/* Items List */}
                <FlatList
                  data={cartItems}
                  keyExtractor={(item) => item.product.id}
                  contentContainerStyle={styles.basketList}
                  renderItem={({ item }) => (
                    <CartItem
                      item={item}
                      currencySymbol={settings.currency}
                      onIncrease={() =>
                        handleUpdateQuantity(item.product.id, item.quantity + 1, item.product.stock)
                      }
                      onDecrease={() =>
                        handleUpdateQuantity(item.product.id, item.quantity - 1, item.product.stock)
                      }
                      onRemove={() => dispatch(removeFromCart(item.product.id))}
                    />
                  )}
                />

                {/* Billing Summary */}
                <View style={styles.summaryContainer}>
                  <SummaryCard
                    subtotal={subtotal}
                    discountAmount={discountAmount}
                    taxAmount={taxAmount}
                    grandTotal={grandTotal}
                    taxRate={settings.taxRate}
                    taxEnabled={settings.taxEnabled}
                    discountValue={discountDetails.value}
                    discountType={discountDetails.type}
                    currencySymbol={settings.currency}
                    customerName={customerInfo.name}
                    onAddDiscountPress={() => {
                      setTempDiscountVal(String(discountDetails.value || ''));
                      setTempDiscountType(discountDetails.type);
                      setDiscountModalVisible(true);
                    }}
                    onCustomerPress={() => {
                      setTempCustName(customerInfo.name);
                      setTempCustPhone(customerInfo.phone);
                      setCustomerModalVisible(true);
                    }}
                  />
                  <Button
                    title="Generate Bill & Checkout"
                    onPress={handleCheckout}
                    loading={checkoutLoading}
                    variant="primary"
                    style={styles.checkoutBtn}
                  />
                </View>
              </View>
            ) : (
              <EmptyState
                title="Basket is Empty"
                message="Choose items from the catalog tab to create a customer ticket."
                actionLabel="Browse Products"
                onActionPress={() => setActiveSegment('catalog')}
              />
            )}
          </View>
        )}

        {/* MODAL: CUSTOMER INFO */}
        <Modal
          visible={customerModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setCustomerModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Customer Details</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.modalInput}
                  value={tempCustName}
                  onChangeText={setTempCustName}
                  placeholder="John Doe"
                  placeholderTextColor={colors.text.disabled}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  style={styles.modalInput}
                  value={tempCustPhone}
                  onChangeText={setTempCustPhone}
                  placeholder="(555) 123-4567"
                  keyboardType="phone-pad"
                  placeholderTextColor={colors.text.disabled}
                />
              </View>

              <View style={styles.modalActions}>
                <Button
                  title="Cancel"
                  onPress={() => setCustomerModalVisible(false)}
                  variant="secondary"
                  style={styles.modalBtn}
                />
                <Button
                  title="Apply Info"
                  onPress={handleSaveCustomer}
                  variant="primary"
                  style={styles.modalBtn}
                />
              </View>
            </View>
          </View>
        </Modal>

        {/* MODAL: DISCOUNT DETAILS */}
        <Modal
          visible={discountModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setDiscountModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Apply Discount</Text>

              {/* Discount Segment */}
              <View style={styles.discountSegmentContainer}>
                <TouchableOpacity
                  style={[
                    styles.discountSegmentBtn,
                    tempDiscountType === 'percentage' && styles.activeDiscountSeg,
                  ]}
                  onPress={() => setTempDiscountType('percentage')}
                >
                  <Text
                    style={[
                      styles.discountSegText,
                      tempDiscountType === 'percentage' && styles.activeDiscountSegText,
                    ]}
                  >
                    Percentage (%)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.discountSegmentBtn,
                    tempDiscountType === 'fixed' && styles.activeDiscountSeg,
                  ]}
                  onPress={() => setTempDiscountType('fixed')}
                >
                  <Text
                    style={[
                      styles.discountSegText,
                      tempDiscountType === 'fixed' && styles.activeDiscountSegText,
                    ]}
                  >
                    Fixed Amount ({settings.currency})
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Discount {tempDiscountType === 'percentage' ? 'Percentage' : 'Value'}
                </Text>
                <TextInput
                  style={styles.modalInput}
                  value={tempDiscountVal}
                  onChangeText={setTempDiscountVal}
                  placeholder={tempDiscountType === 'percentage' ? '10' : '5.00'}
                  keyboardType="numeric"
                  placeholderTextColor={colors.text.disabled}
                />
              </View>

              <View style={styles.modalActions}>
                <Button
                  title="Cancel"
                  onPress={() => setDiscountModalVisible(false)}
                  variant="secondary"
                  style={styles.modalBtn}
                />
                <Button
                  title="Apply Discount"
                  onPress={handleSaveDiscount}
                  variant="primary"
                  style={styles.modalBtn}
                />
              </View>
            </View>
          </View>
        </Modal>

        {/* CONFIRM CLEAR DIALOG */}
        <ConfirmationDialog
          visible={confirmClearVisible}
          title="Empty active basket?"
          message="This action will clear all products from the shopping cart. You will lose the current transaction configuration."
          confirmLabel="Empty Basket"
          cancelLabel="Keep Items"
          variant="danger"
          onConfirm={handleClearBasketConfirm}
          onCancel={() => setConfirmClearVisible(false)}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    padding: spacing.sm,
    gap: spacing.md,
  },
  segmentButton: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: spacing.xs,
  },
  activeSegmentButton: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  segmentText: {
    ...textStyles.bodyMedium,
    color: colors.text.muted,
  },
  activeSegmentText: {
    color: colors.primary,
    fontWeight: '700',
  },
  segmentBadge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.xxs,
  },
  segmentBadgeText: {
    color: colors.text.inverse,
    fontSize: 10,
    fontWeight: '700',
  },
  tabContent: {
    flex: 1,
  },
  filterSection: {
    backgroundColor: colors.surface,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchBar: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  categoryList: {
    paddingHorizontal: spacing.lg,
  },
  gridContent: {
    padding: spacing.md,
    paddingBottom: spacing.giant,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  basketContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  basketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  basketTitle: {
    ...textStyles.title,
    fontWeight: '700',
    color: colors.text.primary,
  },
  clearCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
  },
  clearCartText: {
    ...textStyles.bodyMedium,
    color: colors.error,
    fontWeight: '600',
  },
  basketList: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.giant,
  },
  summaryContainer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  checkoutBtn: {
    height: 48,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 340,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  modalTitle: {
    ...textStyles.h2,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    ...textStyles.captionMedium,
    color: colors.text.secondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  modalInput: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    color: colors.text.primary,
    ...textStyles.body,
    backgroundColor: colors.background,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  modalBtn: {
    flex: 1,
    height: 40,
  },
  discountSegmentContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: spacing.xxs,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  discountSegmentBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
  },
  activeDiscountSeg: {
    backgroundColor: colors.surface,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  discountSegText: {
    ...textStyles.captionMedium,
    color: colors.text.muted,
  },
  activeDiscountSegText: {
    color: colors.primary,
    fontWeight: '600',
  },
});
export default BillingScreen;
