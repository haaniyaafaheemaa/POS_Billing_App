import React from 'react';
import { Pressable, StyleSheet, Text, View, StyleProp, ViewStyle } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { colors, spacing, textStyles } from '../theme';

interface QuantitySelectorProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  maxQuantity: number;
  style?: StyleProp<ViewStyle>;
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onIncrease,
  onDecrease,
  maxQuantity,
  style,
}) => {
  const isMax = quantity >= maxQuantity;

  return (
    <View style={[styles.container, style]}>
      <Pressable
        onPress={onDecrease}
        style={({ pressed }) => [
          styles.actionButton,
          pressed && styles.pressedButton,
        ]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Minus size={14} color={colors.text.primary} />
      </Pressable>
      
      <View style={styles.valueContainer}>
        <Text style={styles.valueText}>{quantity}</Text>
      </View>
      
      <Pressable
        onPress={onIncrease}
        disabled={isMax}
        style={({ pressed }) => [
          styles.actionButton,
          isMax && styles.disabledButton,
          pressed && !isMax && styles.pressedButton,
        ]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Plus size={14} color={isMax ? colors.text.disabled : colors.text.primary} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.divider,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxs,
  },
  actionButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 6,
  },
  pressedButton: {
    backgroundColor: colors.divider,
  },
  disabledButton: {
    opacity: 0.5,
    backgroundColor: colors.divider,
  },
  valueContainer: {
    minWidth: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    ...textStyles.bodyBold,
    color: colors.text.primary,
  },
});
