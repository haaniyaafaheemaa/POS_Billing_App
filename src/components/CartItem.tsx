import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { CartItem as CartItemType } from '../types';
import { colors, spacing, textStyles } from '../theme';
import { formatCurrency } from '../utils/formatters';
import { QuantitySelector } from './QuantitySelector';

interface CartItemProps {
  item: CartItemType;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
  currencySymbol?: string;
}

export const CartItem: React.FC<CartItemProps> = ({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  currencySymbol = '$',
}) => {
  const itemTotal = item.product.price * item.quantity;

  return (
    <View style={styles.container}>
      <View style={styles.leftCol}>
        <View style={styles.meta}>
          <Text style={styles.nameText} numberOfLines={1}>
            {item.product.name}
          </Text>
          <Text style={styles.skuText}>
            {item.product.sku} • {formatCurrency(item.product.price, currencySymbol)} each
          </Text>
        </View>
      </View>

      <View style={styles.rightCol}>
        <QuantitySelector
          quantity={item.quantity}
          onIncrease={onIncrease}
          onDecrease={onDecrease}
          maxQuantity={item.product.stock}
        />
        
        <View style={styles.priceContainer}>
          <Text style={styles.totalText}>
            {formatCurrency(itemTotal, currencySymbol)}
          </Text>
        </View>

        <Pressable
          onPress={onRemove}
          style={({ pressed }) => [
            styles.deleteButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Trash2 size={16} color={colors.error} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  leftCol: {
    flex: 1.1,
    marginRight: spacing.sm,
  },
  meta: {
    justifyContent: 'center',
  },
  nameText: {
    ...textStyles.bodyBold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  skuText: {
    ...textStyles.caption,
    color: colors.text.muted,
  },
  rightCol: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  priceContainer: {
    minWidth: 70,
    alignItems: 'flex-end',
    marginHorizontal: spacing.sm,
  },
  totalText: {
    ...textStyles.bodyBold,
    color: colors.text.primary,
    textAlign: 'right',
  },
  deleteButton: {
    padding: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.xxs,
  },
});
