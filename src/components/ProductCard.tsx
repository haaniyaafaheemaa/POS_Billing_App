import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { Product } from '../types';
import { colors, spacing, textStyles } from '../theme';
import { formatCurrency } from '../utils/formatters';

interface ProductCardProps {
  product: Product;
  onAdd: () => void;
  cartQuantity: number;
  currencySymbol?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAdd,
  cartQuantity,
  currencySymbol = '$',
}) => {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 10;
  
  // Custom styled visual representations for product categories to make the app premium
  const getCategoryTheme = (category: string) => {
    switch (category.toLowerCase()) {
      case 'coffee':
        return { bg: '#EFEBE9', text: '#5D4037', initial: '☕' };
      case 'bakery':
        return { bg: '#FFF3E0', text: '#E65100', initial: '🥐' };
      case 'beverages':
        return { bg: '#E0F7FA', text: '#006064', initial: '🥤' };
      case 'sandwiches':
        return { bg: '#E8F5E9', text: '#1B5E20', initial: '🥪' };
      default:
        return { bg: '#ECEFF1', text: '#37474F', initial: '📦' };
    }
  };

  const catTheme = getCategoryTheme(product.category);

  return (
    <Pressable
      onPress={onAdd}
      disabled={isOutOfStock}
      style={({ pressed }) => [
        styles.card,
        isOutOfStock && styles.outOfStockCard,
        { transform: [{ scale: pressed && !isOutOfStock ? 0.98 : 1 }] },
      ]}
    >
      {/* Product Illustration Fallback */}
      <View style={[styles.imageContainer, { backgroundColor: catTheme.bg }]}>
        <Text style={styles.imageEmoji}>{catTheme.initial}</Text>
        <Text style={[styles.skuText, { color: catTheme.text }]}>{product.sku}</Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.categoryText}>{product.category}</Text>
        <Text style={styles.nameText} numberOfLines={1}>
          {product.name}
        </Text>
        
        <View style={styles.footer}>
          <Text style={styles.priceText}>
            {formatCurrency(product.price, currencySymbol)}
          </Text>

          {/* Stock state badges */}
          {isOutOfStock ? (
            <Text style={styles.outOfStockText}>Out of stock</Text>
          ) : isLowStock ? (
            <Text style={styles.lowStockText}>{product.stock} left</Text>
          ) : (
            <Text style={styles.inStockText}>{product.stock} units</Text>
          )}
        </View>
      </View>

      {/* Cart quantity indicator & add button */}
      {cartQuantity > 0 ? (
        <View style={styles.quantityBadge}>
          <Text style={styles.quantityBadgeText}>{cartQuantity}</Text>
        </View>
      ) : (
        !isOutOfStock && (
          <View style={styles.addButton}>
            <Plus size={16} color={colors.primary} />
          </View>
        )
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    flex: 1,
    marginHorizontal: spacing.xs,
    position: 'relative',
    // Card Shadow
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  outOfStockCard: {
    opacity: 0.5,
  },
  imageContainer: {
    height: 90,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  imageEmoji: {
    fontSize: 32,
    marginBottom: spacing.xxs,
  },
  skuText: {
    ...textStyles.small,
    fontWeight: '600',
    opacity: 0.8,
  },
  infoContainer: {
    flex: 1,
  },
  categoryText: {
    ...textStyles.captionMedium,
    color: colors.text.muted,
    marginBottom: 2,
  },
  nameText: {
    ...textStyles.bodyBold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto', // Push to bottom of details pane
  },
  priceText: {
    ...textStyles.title,
    color: colors.primary,
    fontWeight: '700',
  },
  inStockText: {
    ...textStyles.caption,
    color: colors.text.muted,
  },
  lowStockText: {
    ...textStyles.captionMedium,
    color: colors.warning,
    fontWeight: '600',
  },
  outOfStockText: {
    ...textStyles.captionMedium,
    color: colors.error,
    fontWeight: '600',
  },
  addButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: 16,
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  quantityBadge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: 16,
    minWidth: 28,
    height: 28,
    paddingHorizontal: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBadgeText: {
    ...textStyles.caption,
    color: colors.text.inverse,
    fontWeight: '700',
  },
});
