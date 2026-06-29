import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tag, User } from 'lucide-react-native';
import { colors, spacing, textStyles } from '../theme';
import { formatCurrency } from '../utils/formatters';

interface SummaryCardProps {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
  taxRate: number;
  taxEnabled: boolean;
  discountValue: number;
  discountType: 'percentage' | 'fixed';
  currencySymbol?: string;
  customerName?: string;
  onAddDiscountPress: () => void;
  onCustomerPress: () => void;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  subtotal,
  discountAmount,
  taxAmount,
  grandTotal,
  taxRate,
  taxEnabled,
  discountValue,
  discountType,
  currencySymbol = '$',
  customerName,
  onAddDiscountPress,
  onCustomerPress,
}) => {
  const discountLabel =
    discountValue > 0
      ? discountType === 'percentage'
        ? `Discount (${discountValue}%)`
        : 'Discount (Fixed)'
      : 'Add Discount';

  const customerLabel = customerName ? `Customer: ${customerName}` : 'Add Customer Info';

  return (
    <View style={styles.container}>
      {/* Quick Action Rows */}
      <View style={styles.actionRow}>
        <Pressable
          onPress={onAddDiscountPress}
          style={({ pressed }) => [
            styles.actionChip,
            discountValue > 0 && styles.activeActionChip,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Tag size={14} color={discountValue > 0 ? colors.primary : colors.text.muted} />
          <Text
            style={[
              styles.actionChipText,
              discountValue > 0 && styles.activeActionChipText,
            ]}
          >
            {discountLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={onCustomerPress}
          style={({ pressed }) => [
            styles.actionChip,
            !!customerName && styles.activeActionChip,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <User size={14} color={customerName ? colors.primary : colors.text.muted} />
          <Text
            style={[
              styles.actionChipText,
              !!customerName && styles.activeActionChipText,
            ]}
            numberOfLines={1}
          >
            {customerLabel}
          </Text>
        </Pressable>
      </View>

      <View style={styles.divider} />

      {/* Totals Breakdown */}
      <View style={styles.row}>
        <Text style={styles.label}>Subtotal</Text>
        <Text style={styles.value}>{formatCurrency(subtotal, currencySymbol)}</Text>
      </View>

      {discountAmount > 0 && (
        <View style={styles.row}>
          <Text style={[styles.label, styles.discountText]}>Discount Applied</Text>
          <Text style={[styles.value, styles.discountText]}>
            -{formatCurrency(discountAmount, currencySymbol)}
          </Text>
        </View>
      )}

      {taxEnabled && (
        <View style={styles.row}>
          <Text style={styles.label}>GST / Tax ({taxRate}%)</Text>
          <Text style={styles.value}>{formatCurrency(taxAmount, currencySymbol)}</Text>
        </View>
      )}

      <View style={[styles.divider, styles.thickDivider]} />

      <View style={[styles.row, styles.totalRow]}>
        <Text style={styles.totalLabel}>Grand Total</Text>
        <Text style={styles.totalValue}>{formatCurrency(grandTotal, currencySymbol)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    // Soft Shadow
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  actionChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.divider,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  activeActionChip: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  actionChipText: {
    ...textStyles.captionMedium,
    color: colors.text.secondary,
  },
  activeActionChipText: {
    color: colors.primary,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  label: {
    ...textStyles.body,
    color: colors.text.secondary,
  },
  value: {
    ...textStyles.bodyMedium,
    color: colors.text.primary,
  },
  discountText: {
    color: colors.text.success,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.sm,
  },
  thickDivider: {
    backgroundColor: colors.border,
  },
  totalRow: {
    marginBottom: 0,
    marginTop: spacing.xxs,
  },
  totalLabel: {
    ...textStyles.title,
    fontWeight: '700',
    color: colors.text.primary,
  },
  totalValue: {
    ...textStyles.h2,
    fontWeight: '700',
    color: colors.primary,
  },
});
