import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  Clipboard,
  Platform,
  Share,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Printer, Share2, Copy, Check } from 'lucide-react-native';

import { useAppSelector } from '../hooks/useRedux';
import { selectSettings } from '../store/settingsSlice';
import { selectInvoices } from '../store/invoiceSlice';
import { colors, spacing, textStyles } from '../theme';
import { Button } from '../components/Button';
import { useToast } from '../components/Toast';
import { RootStackParamList } from '../navigation/types';
import { formatCurrency, getFullDateTimeString } from '../utils/formatters';

type ReceiptScreenRouteProp = RouteProp<RootStackParamList, 'ReceiptPreview'>;

export const ReceiptScreen: React.FC = () => {
  const route = useRoute<ReceiptScreenRouteProp>();
  const navigation = useNavigation();
  const { showToast } = useToast();
  
  const settings = useAppSelector(selectSettings);
  const invoices = useAppSelector(selectInvoices);

  // Retrieve invoice from route parameters
  const { invoiceId, invoice: passedInvoice } = route.params || {};
  const invoice = passedInvoice || invoices.find((inv) => inv.id === invoiceId);

  if (!invoice) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: Invoice data could not be found.</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  // Print simulation
  const handlePrint = () => {
    showToast('Connecting to thermal printer...', 'info');
    setTimeout(() => {
      showToast(`Receipt ${invoice.invoiceNumber} printed successfully`, 'success');
    }, 1500);
  };

  // Share simulation
  const handleShare = async () => {
    try {
      const message = `Receipt from ${settings.storeInfo.name}\nInvoice: ${
        invoice.invoiceNumber
      }\nDate: ${getFullDateTimeString(invoice.createdAt)}\nTotal: ${formatCurrency(
        invoice.grandTotal,
        settings.currency
      )}\nThank you!`;

      await Share.share({
        message,
        title: `Receipt ${invoice.invoiceNumber}`,
      });
    } catch (err) {
      console.error(err);
      showToast('Could not initiate share services', 'error');
    }
  };

  // Copy to clipboard
  const handleCopyToClipboard = () => {
    const textLines = [
      `=== ${settings.storeInfo.name.toUpperCase()} ===`,
      settings.storeInfo.address,
      settings.storeInfo.phone,
      '--------------------------------',
      `Invoice: ${invoice.invoiceNumber}`,
      `Date: ${getFullDateTimeString(invoice.createdAt)}`,
      `Cashier: ${invoice.cashierName}`,
      '--------------------------------',
      'ITEMS:',
      ...invoice.items.map(
        (it) =>
          `${it.product.name} x${it.quantity} @ ${formatCurrency(
            it.product.price,
            settings.currency
          )} = ${formatCurrency(it.product.price * it.quantity, settings.currency)}`
      ),
      '--------------------------------',
      `Subtotal: ${formatCurrency(invoice.subtotal, settings.currency)}`,
      invoice.discountAmount > 0
        ? `Discount: -${formatCurrency(invoice.discountAmount, settings.currency)}`
        : '',
      settings.taxEnabled
        ? `GST (${invoice.taxRate}%): ${formatCurrency(invoice.taxAmount, settings.currency)}`
        : '',
      `GRAND TOTAL: ${formatCurrency(invoice.grandTotal, settings.currency)}`,
      '--------------------------------',
      settings.receiptFooter,
      '================================',
    ]
      .filter(Boolean)
      .join('\n');

    Clipboard.setString(textLines);
    showToast('Receipt details copied to clipboard', 'success');
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        
        {/* RECEIPT PAPER WRAPPER */}
        <View style={styles.receiptPaper}>
          
          {/* Header */}
          <Text style={styles.storeName}>{settings.storeInfo.name}</Text>
          <Text style={styles.storeAddress}>{settings.storeInfo.address}</Text>
          <Text style={styles.storePhone}>{settings.storeInfo.phone}</Text>

          {/* Dotted Line */}
          <View style={styles.dottedDivider} />

          {/* Metadata Grid */}
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Invoice No:</Text>
            <Text style={styles.metaValue}>{invoice.invoiceNumber}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Date / Time:</Text>
            <Text style={styles.metaValue}>{getFullDateTimeString(invoice.createdAt)}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Cashier:</Text>
            <Text style={styles.metaValue}>{invoice.cashierName}</Text>
          </View>

          {invoice.customerName && (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Customer:</Text>
              <Text style={styles.metaValue}>
                {invoice.customerName} {invoice.customerPhone ? `(${invoice.customerPhone})` : ''}
              </Text>
            </View>
          )}

          {/* Dotted Line */}
          <View style={styles.dottedDivider} />

          {/* TABLE HEADER */}
          <View style={styles.tableRow}>
            <Text style={[styles.th, styles.colDesc]}>Description</Text>
            <Text style={[styles.th, styles.colQty]}>Qty</Text>
            <Text style={[styles.th, styles.colRate]}>Rate</Text>
            <Text style={[styles.th, styles.colTotal]}>Amount</Text>
          </View>

          {/* Dotted Line */}
          <View style={styles.dottedDivider} />

          {/* LINE ITEMS */}
          {invoice.items.map((item) => (
            <View key={item.product.id} style={styles.tableRow}>
              <Text style={[styles.td, styles.colDesc]} numberOfLines={2}>
                {item.product.name}
              </Text>
              <Text style={[styles.td, styles.colQty]}>{item.quantity}</Text>
              <Text style={[styles.td, styles.colRate]}>
                {formatCurrency(item.product.price, settings.currency)}
              </Text>
              <Text style={[styles.td, styles.colTotal]}>
                {formatCurrency(item.product.price * item.quantity, settings.currency)}
              </Text>
            </View>
          ))}

          {/* Dotted Line */}
          <View style={styles.dottedDivider} />

          {/* CALCULATIONS */}
          <View style={styles.calcRow}>
            <Text style={styles.calcLabel}>Subtotal</Text>
            <Text style={styles.calcValue}>{formatCurrency(invoice.subtotal, settings.currency)}</Text>
          </View>

          {invoice.discountAmount > 0 && (
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>
                Discount ({invoice.discountType === 'percentage' ? `${invoice.discountValue}%` : 'Fixed'})
              </Text>
              <Text style={styles.calcValue}>
                -{formatCurrency(invoice.discountAmount, settings.currency)}
              </Text>
            </View>
          )}

          {settings.taxEnabled && (
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>GST / VAT ({invoice.taxRate}%)</Text>
              <Text style={styles.calcValue}>{formatCurrency(invoice.taxAmount, settings.currency)}</Text>
            </View>
          )}

          {/* Double Dotted Line for grand total */}
          <View style={styles.dottedDivider} />
          
          <View style={[styles.calcRow, styles.grandTotalRow]}>
            <Text style={styles.grandTotalLabel}>TOTAL AMOUNT</Text>
            <Text style={styles.grandTotalValue}>
              {formatCurrency(invoice.grandTotal, settings.currency)}
            </Text>
          </View>

          <View style={styles.dottedDivider} />

          {/* FOOTER */}
          <Text style={styles.footerMessage}>{settings.receiptFooter}</Text>

          {/* Visual Barcode Placeholder */}
          <View style={styles.barcodeContainer}>
            <View style={styles.barcodeLines}>
              {Array.from({ length: 28 }).map((_, idx) => {
                const width = idx % 3 === 0 ? 3 : idx % 2 === 0 ? 1 : 2;
                const margin = idx % 4 === 0 ? 2 : 1;
                return (
                  <View
                    key={`bar-${idx}`}
                    style={[
                      styles.barcodeBar,
                      { width, marginRight: margin },
                    ]}
                  />
                );
              })}
            </View>
            <Text style={styles.barcodeText}>{invoice.id.toUpperCase()}</Text>
          </View>

        </View>

        {/* RECEIPT ACTIONS SECTION */}
        <View style={styles.actionSection}>
          <View style={styles.rowButtons}>
            <Button
              title="Print Receipt"
              onPress={handlePrint}
              variant="primary"
              style={styles.actionBtn}
              textStyle={styles.actionBtnText}
            >
              <Printer size={18} color="#fff" />
            </Button>

            <Button
              title="Share"
              onPress={handleShare}
              variant="outline"
              style={styles.actionBtn}
              textStyle={styles.actionBtnText}
            >
              <Share2 size={18} color={colors.primary} />
            </Button>
          </View>

          <View style={styles.rowButtons}>
            <Button
              title="Copy Text"
              onPress={handleCopyToClipboard}
              variant="outline"
              style={styles.actionBtn}
              textStyle={styles.actionBtnText}
            >
              <Copy size={18} color={colors.primary} />
            </Button>

            <Button
              title="Done"
              onPress={() => navigation.goBack()}
              variant="secondary"
              style={styles.actionBtn}
              textStyle={styles.actionBtnText}
            >
              <Check size={18} color={colors.text.primary} />
            </Button>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.giant,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  errorText: {
    ...textStyles.bodyBold,
    color: colors.error,
  },
  receiptPaper: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    // Receipt shadow
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: spacing.xl,
  },
  storeName: {
    ...textStyles.h2,
    fontWeight: '700',
    color: colors.text.primary,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  storeAddress: {
    ...textStyles.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 2,
  },
  storePhone: {
    ...textStyles.caption,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  dottedDivider: {
    height: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    marginVertical: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xxs,
  },
  metaLabel: {
    ...textStyles.caption,
    color: colors.text.muted,
  },
  metaValue: {
    ...textStyles.captionMedium,
    color: colors.text.primary,
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xxs,
  },
  th: {
    ...textStyles.captionMedium,
    fontWeight: '700',
    color: colors.text.primary,
    textTransform: 'uppercase',
  },
  td: {
    ...textStyles.captionMedium,
    color: colors.text.secondary,
  },
  colDesc: {
    flex: 2,
    textAlign: 'left',
  },
  colQty: {
    flex: 0.5,
    textAlign: 'center',
  },
  colRate: {
    flex: 1,
    textAlign: 'right',
  },
  colTotal: {
    flex: 1.2,
    textAlign: 'right',
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xxs,
  },
  calcLabel: {
    ...textStyles.captionMedium,
    color: colors.text.secondary,
  },
  calcValue: {
    ...textStyles.captionMedium,
    color: colors.text.primary,
  },
  grandTotalRow: {
    paddingVertical: spacing.xs,
  },
  grandTotalLabel: {
    ...textStyles.bodyBold,
    fontWeight: '700',
    color: colors.text.primary,
  },
  grandTotalValue: {
    ...textStyles.title,
    fontWeight: '700',
    color: colors.text.primary,
  },
  footerMessage: {
    ...textStyles.caption,
    color: colors.text.muted,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  barcodeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  barcodeLines: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    marginBottom: spacing.xs,
  },
  barcodeBar: {
    backgroundColor: '#000',
    height: 40,
  },
  barcodeText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 9,
    letterSpacing: 1.5,
    color: colors.text.muted,
  },
  actionSection: {
    gap: spacing.md,
  },
  rowButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionBtnText: {
    ...textStyles.bodyBold,
  },
});
export default ReceiptScreen;
